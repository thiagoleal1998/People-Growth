ALTER TABLE columnists ADD COLUMN video_url TEXT;

CREATE TABLE columnist_instagram_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  columnist_id uuid NOT NULL REFERENCES columnists(id) ON DELETE CASCADE,
  post_url TEXT NOT NULL,
  "order" INT NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE columnist_instagram_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access to columnist_instagram_posts" ON columnist_instagram_posts
  FOR ALL USING (current_user_role() = 'admin');

CREATE POLICY "Columnist manages own instagram posts" ON columnist_instagram_posts
  FOR ALL USING (columnist_id = current_user_columnist_id());

CREATE POLICY "Public can read columnist_instagram_posts" ON columnist_instagram_posts
  FOR SELECT USING (true);
