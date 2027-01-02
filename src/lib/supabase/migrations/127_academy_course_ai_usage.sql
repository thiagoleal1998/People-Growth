-- Declaração de uso de IA na produção de um curso da Academy, mesmo
-- mecanismo já usado pelos artigos (ver ai_usage em articles, migração
-- que criou essa tabela, e src/lib/ai-disclosure.ts). Null/vazio = sem
-- declaração pública.
alter table academy_courses add column ai_usage text[];
