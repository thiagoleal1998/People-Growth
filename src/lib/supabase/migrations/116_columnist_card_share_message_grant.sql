-- 112_columnists_column_grants.sql locked the "authenticated" role's UPDATE
-- on columnists down to an explicit column allowlist. 115 added two new
-- columns the columnist's own profile form (updateOwnColumnistProfile, which
-- writes through createClient(), not the service-role client) now writes —
-- without this grant that update would silently fail to persist them.
GRANT UPDATE (whatsapp_share_message_pt, whatsapp_share_message_en) ON columnists TO authenticated;
