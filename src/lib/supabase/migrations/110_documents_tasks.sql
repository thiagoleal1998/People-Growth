-- Structured task list per ata (owner/status/deadline/notes per item), so the
-- admin UI can render a real table instead of a wall of pasted text. Optional
-- — an ata added by hand through the admin form just leaves this null and
-- falls back to rendering `content` as plain text.
ALTER TABLE documents ADD COLUMN tasks JSONB;
