ALTER TABLE announcements ADD COLUMN audience TEXT NOT NULL DEFAULT 'all'
  CHECK (audience IN ('all', 'c_level', 'equipe', 'colunista'));

DROP POLICY "Logged-in users can read announcements" ON announcements;
CREATE POLICY "Logged-in users can read announcements" ON announcements FOR SELECT USING (
  current_user_role() = 'admin'
  OR audience = 'all'
  OR (audience = 'equipe' AND current_user_role() = 'equipe')
  OR (audience = 'colunista' AND current_user_role() = 'columnist')
  OR (audience = 'c_level' AND current_user_is_founder())
);
