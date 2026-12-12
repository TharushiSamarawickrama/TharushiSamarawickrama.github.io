/* eslint-disable no-control-regex -- Reject disallowed input control characters explicitly. */
interface Env {
  DB: D1Database;
  ALLOWED_ORIGINS: string;
  TURNSTILE_HOSTNAMES: string;
  TURNSTILE_ACTION: string;
  TURNSTILE_SECRET_KEY: string;
  CONTACT_RATE_LIMITER: {
    limit: (input: { key: string }) => Promise<{ success: boolean }>;
  };
}
const MAX_BYTES = 20_000;
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGINS.split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cors: Record<string, string> = {
      Vary: "Origin",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    };
    if (allowed.includes(origin)) cors["Access-Control-Allow-Origin"] = origin;
    const reply = (status: number, body: Record<string, unknown>) =>
      Response.json(body, { status, headers: cors });
    if (new URL(request.url).pathname !== "/api/contact")
      return reply(404, { ok: false, error: "Not found." });
    if (!origin || !allowed.includes(origin))
      return reply(403, { ok: false, error: "Origin not allowed." });
    if (request.method === "OPTIONS") {
      const headers = (
        request.headers.get("Access-Control-Request-Headers") || ""
      )
        .split(",")
        .map((h) => h.trim().toLowerCase())
        .filter(Boolean);
      if (
        request.headers.get("Access-Control-Request-Method") !== "POST" ||
        headers.some((h) => h !== "content-type")
      )
        return reply(403, { ok: false, error: "Preflight not allowed." });
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "600",
        },
      });
    }
    if (request.method !== "POST")
      return new Response(
        JSON.stringify({ ok: false, error: "Method not allowed." }),
        {
          status: 405,
          headers: {
            ...cors,
            "Content-Type": "application/json",
            Allow: "POST, OPTIONS",
          },
        },
      );
    if (
      request.headers
        .get("Content-Type")
        ?.split(";")[0]
        .trim()
        .toLowerCase() !== "application/json"
    )
      return reply(415, { ok: false, error: "Send JSON content." });
    if (Number(request.headers.get("Content-Length")) > MAX_BYTES)
      return reply(413, { ok: false, error: "Request too large." });
    try {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      if (!env.CONTACT_RATE_LIMITER || !env.TURNSTILE_SECRET_KEY || !env.DB)
        return reply(503, {
          ok: false,
          error:
            "Contact is temporarily unavailable. Please email me directly.",
        });
      if (!(await env.CONTACT_RATE_LIMITER.limit({ key: ip })).success)
        return reply(429, {
          ok: false,
          error: "Too many attempts. Please wait a minute before retrying.",
        });
      const reader = request.body?.getReader();
      if (!reader)
        return reply(400, { ok: false, error: "Request body is required." });
      const chunks: Uint8Array[] = [];
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_BYTES) {
          await reader.cancel();
          return reply(413, { ok: false, error: "Request too large." });
        }
        chunks.push(value);
      }
      const bytes = new Uint8Array(size);
      let offset = 0;
      for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.length;
      }
      let raw: unknown;
      try {
        raw = JSON.parse(new TextDecoder().decode(bytes));
      } catch {
        return reply(400, { ok: false, error: "Invalid JSON." });
      }
      if (!raw || typeof raw !== "object" || Array.isArray(raw))
        return reply(400, { ok: false, error: "Invalid form data." });
      const data = raw as Record<string, unknown>;
      if (
        data.website !== undefined &&
        (typeof data.website !== "string" || data.website.trim())
      )
        return reply(400, { ok: false, error: "Submission rejected." });
      const limits: Record<string, number> = {
        name: 100,
        email: 254,
        subject: 150,
        message: 5000,
      };
      const clean: Record<string, string> = {};
      for (const [key, max] of Object.entries(limits)) {
        if (typeof data[key] !== "string")
          return reply(400, { ok: false, error: "All fields are required." });
        const value = (data[key] as string)
          .normalize("NFC")
          .trim()
          .replace(/\r\n/g, "\n");
        if (
          !value ||
          value.length > max ||
          /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) ||
          (key !== "message" && /[\r\n]/.test(value))
        )
          return reply(400, { ok: false, error: `Invalid ${key}.` });
        clean[key] = value;
      }
      clean.email = clean.email.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email))
        return reply(400, { ok: false, error: "Enter a valid email address." });
      if (
        typeof data.token !== "string" ||
        !data.token ||
        data.token.length > 2048
      )
        return reply(400, { ok: false, error: "Verification is required." });
      let verified: { success?: boolean; hostname?: string; action?: string };
      try {
        const response = await fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              secret: env.TURNSTILE_SECRET_KEY,
              response: data.token,
              remoteip: ip,
            }),
            signal: AbortSignal.timeout(8000),
          },
        );
        if (!response.ok) throw new Error("Verification unavailable");
        verified = await response.json();
      } catch {
        return reply(503, {
          ok: false,
          error: "Verification is temporarily unavailable. Please retry.",
        });
      }
      if (
        !verified.success ||
        !env.TURNSTILE_HOSTNAMES.split(",")
          .map((h) => h.trim())
          .includes(verified.hostname || "") ||
        verified.action !== env.TURNSTILE_ACTION
      )
        return reply(400, {
          ok: false,
          error: "Verification failed or expired. Please verify again.",
        });
      const result = await env.DB.prepare(
        "INSERT INTO contact_messages (id, name, email, subject, message) VALUES (?, ?, ?, ?, ?)",
      )
        .bind(
          crypto.randomUUID(),
          clean.name,
          clean.email,
          clean.subject,
          clean.message,
        )
        .run();
      if (!result.success) throw new Error("Storage failed");
      return reply(201, { ok: true, message: "Message saved." });
    } catch {
      return reply(503, {
        ok: false,
        error:
          "Your message could not be saved. Please try again or email me directly.",
      });
    }
  },
};
