CREATE TABLE columnist_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  columnist_id uuid NOT NULL REFERENCES columnists(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  link_url TEXT,
  cover_image TEXT,
  "order" INT NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE columnist_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access to columnist_projects" ON columnist_projects
  FOR ALL USING (current_user_role() = 'admin');

CREATE POLICY "Columnist manages own projects" ON columnist_projects
  FOR ALL USING (columnist_id = current_user_columnist_id());

CREATE POLICY "Public can read columnist_projects" ON columnist_projects
  FOR SELECT USING (true);
