CREATE TABLE IF NOT EXISTS contact_messages (
 id TEXT PRIMARY KEY NOT NULL,
 name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 100),
 email TEXT NOT NULL CHECK(length(email) BETWEEN 3 AND 254),
 subject TEXT NOT NULL CHECK(length(subject) BETWEEN 1 AND 150),
 message TEXT NOT NULL CHECK(length(message) BETWEEN 1 AND 5000),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','read','archived'))
);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages(created_at);
