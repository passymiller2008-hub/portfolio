ALTER TABLE contact_messages ADD COLUMN submission_hash TEXT;
ALTER TABLE project_inquiries ADD COLUMN submission_hash TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_contact_submission_hash
  ON contact_messages(submission_hash);
CREATE UNIQUE INDEX IF NOT EXISTS idx_inquiry_submission_hash
  ON project_inquiries(submission_hash);
