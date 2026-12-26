-- Second document category under the same C-level-only "Documentos" section:
-- institutional/strategy reference docs (not meeting minutes). Same table,
-- same RLS — just widens the allowed category.
ALTER TABLE documents DROP CONSTRAINT documents_category_check;
ALTER TABLE documents ADD CONSTRAINT documents_category_check CHECK (category IN ('ata', 'estrategia'));
