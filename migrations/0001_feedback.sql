CREATE TABLE feedback (
  id INTEGER PRIMARY KEY,
  name TEXT,
  feedback TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX feedback_time ON feedback(created_at);
