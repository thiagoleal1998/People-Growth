-- Internal C-level-only documents (starting with meeting minutes/"atas").
-- Same gate as finance_clients/finance_entries (088_finance.sql):
-- current_user_role() = 'admin' AND current_user_is_founder(). category is
-- kept open-ended (not just 'ata') so future document types can reuse this
-- same table/section instead of a new migration each time.
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL DEFAULT 'ata' CHECK (category IN ('ata')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  document_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Founders have full access to documents" ON documents
  FOR ALL USING (current_user_role() = 'admin' AND current_user_is_founder());
