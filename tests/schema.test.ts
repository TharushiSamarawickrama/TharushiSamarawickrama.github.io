import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
it("migration accepts a message, generates defaults, and enforces constraints", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(
      readFileSync(
        "worker/migrations/0001_create_contact_messages.sql",
        "utf8",
      ),
    );
    const insert = db.prepare(
      "INSERT INTO contact_messages (id,name,email,subject,message) VALUES (?, ?, ?, ?, ?)",
    );
    insert.run("test", "Test Person", "test@example.com", "Hello", "Message");
    const row = db
      .prepare("SELECT status,created_at FROM contact_messages")
      .get();
    expect(row?.status).toBe("new");
    expect(row?.created_at).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/);
    expect(() =>
      insert.run("empty", "", "test@example.com", "Hello", "Message"),
    ).toThrow();
    expect(() =>
      insert.run(
        "long",
        "Name",
        "test@example.com",
        "x".repeat(151),
        "Message",
      ),
    ).toThrow();
    expect(() =>
      db.prepare("UPDATE contact_messages SET status='invalid'").run(),
    ).toThrow();
  } finally {
    db.close();
  }
});
