ALTER TABLE feedback ADD COLUMN log_text TEXT;
ALTER TABLE feedback ADD COLUMN incident_id TEXT;
CREATE UNIQUE INDEX feedback_incident ON feedback(incident_id);
