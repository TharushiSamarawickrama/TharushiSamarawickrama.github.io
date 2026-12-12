import { describe, it, expect, vi, afterEach } from "vitest";
import worker from "../worker/src/index";
const payload = {
  name: " Test Person ",
  email: "TEST@example.com",
  subject: " Hello ",
  message: "A message",
  token: "valid-token",
  website: "",
};
function setup() {
  const run = vi.fn().mockResolvedValue({ success: true });
  const bind = vi.fn().mockReturnValue({ run });
  const prepare = vi.fn().mockReturnValue({ bind });
  const env = {
    ALLOWED_ORIGINS: "http://localhost:5173",
    TURNSTILE_HOSTNAMES: "localhost",
    TURNSTILE_ACTION: "contact",
    TURNSTILE_SECRET_KEY: "test-secret",
    DB: { prepare },
    CONTACT_RATE_LIMITER: {
      limit: vi.fn().mockResolvedValue({ success: true }),
    },
  };
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        Response.json({
          success: true,
          hostname: "localhost",
          action: "contact",
        }),
      ),
  );
  return {
    env: env as unknown as Parameters<typeof worker.fetch>[1],
    run,
    bind,
    prepare,
    rate: env.CONTACT_RATE_LIMITER.limit,
  };
}
function request(
  data: unknown = payload,
  headers: Record<string, string> = {},
  method = "POST",
) {
  return new Request("https://api.test/api/contact", {
    method,
    headers: {
      Origin: "http://localhost:5173",
      "Content-Type": "application/json",
      ...headers,
    },
    ...(method === "POST" ? { body: JSON.stringify(data) } : {}),
  });
}
afterEach(() => vi.unstubAllGlobals());
describe("contact API", () => {
  it("saves normalized fields with bound SQL parameters", async () => {
    const { env, bind, prepare } = setup();
    const r = await worker.fetch(request(), env);
    expect(r.status).toBe(201);
    expect(await r.json()).toMatchObject({ ok: true });
    expect(prepare).toHaveBeenCalledWith(
      expect.stringContaining("VALUES (?, ?, ?, ?, ?)"),
    );
    expect(bind).toHaveBeenCalledWith(
      expect.any(String),
      "Test Person",
      "test@example.com",
      "Hello",
      "A message",
    );
  });
  it.each([
    { ...payload, email: "bad" },
    { ...payload, name: "" },
    { ...payload, message: undefined },
    { ...payload, subject: "x".repeat(151) },
    { ...payload, token: "" },
    { ...payload, website: "spam" },
    { ...payload, name: "Header\ninjection" },
  ])("rejects invalid input %#", async (data) => {
    const { env, run } = setup();
    expect((await worker.fetch(request(data), env)).status).toBe(400);
    expect(run).not.toHaveBeenCalled();
  });
  it("rejects oversized declared payload", async () => {
    const { env } = setup();
    expect(
      (await worker.fetch(request(payload, { "Content-Length": "25000" }), env))
        .status,
    ).toBe(413);
  });
  it("limits streamed body without content-length", async () => {
    const { env } = setup();
    expect(
      (
        await worker.fetch(
          request({ ...payload, message: "x".repeat(21000) }),
          env,
        )
      ).status,
    ).toBe(413);
  });
  it("rejects malformed JSON", async () => {
    const { env } = setup();
    const req = new Request("https://api.test/api/contact", {
      method: "POST",
      headers: {
        Origin: "http://localhost:5173",
        "Content-Type": "application/json",
      },
      body: "{",
    });
    expect((await worker.fetch(req, env)).status).toBe(400);
  });
  it.each(["GET", "PUT", "DELETE"])(
    "disallows %s and exposes no records",
    async (method) => {
      const { env, run } = setup();
      expect(
        (await worker.fetch(request(payload, {}, method), env)).status,
      ).toBe(405);
      expect(run).not.toHaveBeenCalled();
    },
  );
  it("rejects unsupported content type", async () => {
    const { env } = setup();
    expect(
      (
        await worker.fetch(
          request(payload, { "Content-Type": "text/plain" }),
          env,
        )
      ).status,
    ).toBe(415);
  });
  it("allows a valid CORS preflight", async () => {
    const { env } = setup();
    const r = await worker.fetch(
      request(
        null,
        {
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "content-type",
        },
        "OPTIONS",
      ),
      env,
    );
    expect(r.status).toBe(204);
    expect(r.headers.get("Access-Control-Allow-Origin")).toBe(
      "http://localhost:5173",
    );
  });
  it("rejects disallowed origins", async () => {
    const { env } = setup();
    const r = await worker.fetch(
      request(payload, { Origin: "https://evil.test" }),
      env,
    );
    expect(r.status).toBe(403);
    expect(r.headers.has("Access-Control-Allow-Origin")).toBe(false);
  });
  it("rejects preflight for unsupported headers", async () => {
    const { env } = setup();
    expect(
      (
        await worker.fetch(
          request(
            null,
            {
              "Access-Control-Request-Method": "POST",
              "Access-Control-Request-Headers": "authorization",
            },
            "OPTIONS",
          ),
          env,
        )
      ).status,
    ).toBe(403);
  });
  it.each([
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { success: true, hostname: "evil.test", action: "contact" },
    { success: true, hostname: "localhost", action: "wrong" },
  ])(
    "rejects invalid, duplicate, hostname or action verification %#",
    async (result) => {
      const { env, run } = setup();
      vi.mocked(fetch).mockResolvedValue(Response.json(result));
      expect((await worker.fetch(request(), env)).status).toBe(400);
      expect(run).not.toHaveBeenCalled();
    },
  );
  it("handles Siteverify outage", async () => {
    const { env } = setup();
    vi.mocked(fetch).mockRejectedValue(new Error("network"));
    expect((await worker.fetch(request(), env)).status).toBe(503);
  });
  it("does not leak database errors", async () => {
    const { env, run } = setup();
    run.mockRejectedValue(new Error("private database detail"));
    const r = await worker.fetch(request(), env);
    expect(r.status).toBe(503);
    expect(await r.text()).not.toContain("private database detail");
  });
  it("does not claim success on failed insert", async () => {
    const { env, run } = setup();
    run.mockResolvedValue({ success: false });
    expect((await worker.fetch(request(), env)).status).toBe(503);
  });
  it("applies rate limiting before verification", async () => {
    const { env, rate } = setup();
    rate.mockResolvedValue({ success: false });
    expect((await worker.fetch(request(), env)).status).toBe(429);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("returns 404 for other routes", async () => {
    const { env } = setup();
    expect(
      (await worker.fetch(new Request("https://api.test/messages"), env))
        .status,
    ).toBe(404);
  });
});
