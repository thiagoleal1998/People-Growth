-- Adds a public/private toggle to columnist_projects (admin/colunista
-- portfolio editor). Existing rows default to visible (true) so nothing
-- already published disappears when this ships.
ALTER TABLE columnist_projects ADD COLUMN is_public BOOLEAN NOT NULL DEFAULT true;

-- The "Admin full access" and "Columnist manages own projects" policies are
-- untouched (FOR ALL, no is_public filter) — admin and the owning columnist
-- always see/edit their own private projects. Only the public-read policy
-- (used by anonymous visitors, and by anyone else's session via RLS's OR
-- logic) is narrowed, so a project marked private stops being enforced by
-- the frontend alone (CLAUDE.md: hiding it in the UI "não conta como
-- correção" — this is the actual authorization check).
DROP POLICY "Public can read columnist_projects" ON columnist_projects;
CREATE POLICY "Public can read columnist_projects" ON columnist_projects
  FOR SELECT USING (is_public = true);
