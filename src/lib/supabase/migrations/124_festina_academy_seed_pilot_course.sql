-- Conteúdo original do curso-piloto da Festina Academy ("Inteligência
-- Artificial para Negócios", 6 módulos/6 aulas, quiz com gabarito, e
-- roteiro/storyboard de produção das 2 primeiras aulas) + 4 cursos
-- "em breve" (sem módulo/aula, só registro no catálogo).
--
-- Tudo entra como status = 'draft' (curso) / 'draft' (aulas) de propósito:
-- fica pronto para revisão editorial no admin antes de ser publicado
-- (status 'active' no curso, 'published' em cada aula) — nada aqui vai
-- ao ar sozinho só por rodar esta migração.
--
-- Nenhum arquivo de vídeo real existe ainda: video_url/video_poster_url/
-- video_vtt_url ficam NULL de propósito; o roteiro completo das aulas 1 e
-- 2 está em production_notes (nunca exposto na página pública, ver GRANT
-- em 123_festina_academy.sql), pronto para quando a gravação acontecer.

DO $migration$
DECLARE
  v_course_id uuid;
  v_m1_id uuid;
  v_m2_id uuid;
  v_m3_id uuid;
  v_m4_id uuid;
  v_m5_id uuid;
  v_m6_id uuid;
  v_l1_id uuid;
  v_l2_id uuid;
  v_l3_id uuid;
  v_l4_id uuid;
  v_l5_id uuid;
  v_l6_id uuid;
BEGIN

INSERT INTO academy_courses (
  slug, title_pt, title_en, subtitle_pt, subtitle_en, description_pt, description_en,
  category, level, objectives_pt, objectives_en, audience_pt, audience_en,
  prerequisites_pt, prerequisites_en, estimated_hours, author_pt, author_en,
  status, "order"
) VALUES (
  'inteligencia-artificial-para-negocios',
  'Inteligência Artificial para Negócios',
  'Artificial Intelligence for Business',
  'Um curso gratuito e prático para aplicar IA no seu negócio, sem precisar de conhecimento técnico prévio.',
  'A free, practical course to apply AI in your business — no prior technical knowledge required.',
  $pg$Este curso-piloto da Festina Academy ensina, de forma prática e sem jargão técnico, como donos e profissionais de pequenos e médios negócios podem começar a usar inteligência artificial generativa no dia a dia — do atendimento ao cliente à automação de processos — sempre com foco em uso responsável e no menor custo operacional possível. São 6 módulos, cada um com uma aula contendo explicação, exemplo real, atividade prática e quiz de fixação, terminando em um projeto prático que você aplica diretamente no seu próprio negócio.$pg$,
  $pg$This pilot course from Festina Academy teaches, in a practical and jargon-free way, how small and medium business owners and professionals can start using generative AI in their day to day — from customer service to process automation — always with a focus on responsible use and the lowest possible operating cost. It has 6 modules, each with one lesson containing an explanation, a real example, a hands-on activity and a quiz, ending in a practical project you apply directly to your own business.$pg$,
  'Inteligência Artificial',
  'beginner',
  $pg$Ao final deste curso, você será capaz de: reconhecer onde a IA generativa já pode ajudar no seu negócio; escrever prompts estruturados que geram resultados melhores; avaliar quando um processo é um bom candidato para automação; aplicar uma checklist de uso responsável antes de publicar qualquer conteúdo gerado por IA; e ter, ao final, um primeiro projeto prático aplicado ao seu próprio negócio.$pg$,
  $pg$By the end of this course, you will be able to: recognize where generative AI can already help your business; write structured prompts that produce better results; assess when a process is a good candidate for automation; apply a responsible-use checklist before publishing any AI-generated content; and finish with a first practical project applied to your own business.$pg$,
  'Donos de pequenos e médios negócios, e profissionais de atendimento, marketing, operações e finanças que querem começar a usar IA no dia a dia, sem experiência técnica prévia.',
  'Owners of small and medium businesses, and customer service, marketing, operations and finance professionals who want to start using AI day to day, with no prior technical background.',
  'Nenhum conhecimento técnico prévio é necessário. É recomendado ter acesso a algum assistente de IA generativa (gratuito ou pago) para realizar as atividades práticas.',
  'No prior technical knowledge is required. Access to a generative AI assistant (free or paid) is recommended to complete the hands-on activities.',
  3,
  'Equipe Festina Academy',
  'Festina Academy Team',
  'draft',
  1
) RETURNING id INTO v_course_id;

-- ---------------------------------------------------------------------
-- Módulos
-- ---------------------------------------------------------------------

INSERT INTO academy_modules (course_id, title_pt, title_en, objectives_pt, objectives_en, "order")
VALUES (v_course_id, 'Fundamentos de IA', 'AI Fundamentals',
  'Entender o que é IA, machine learning e IA generativa, e reconhecer onde essa tecnologia já está presente no dia a dia.',
  'Understand what AI, machine learning and generative AI are, and recognize where this technology already shows up in everyday life.', 1)
RETURNING id INTO v_m1_id;

INSERT INTO academy_modules (course_id, title_pt, title_en, objectives_pt, objectives_en, "order")
VALUES (v_course_id, 'IA no dia a dia do negócio', 'AI in everyday business',
  'Mapear as áreas de um negócio onde a IA generativa já ajuda hoje, sem exigir equipe técnica.',
  'Map the areas of a business where generative AI already helps today, with no technical team required.', 2)
RETURNING id INTO v_m2_id;

INSERT INTO academy_modules (course_id, title_pt, title_en, objectives_pt, objectives_en, "order")
VALUES (v_course_id, 'Engenharia de prompts', 'Prompt engineering',
  'Aplicar uma estrutura simples para escrever pedidos melhores a uma IA generativa, e refinar resultados a partir da resposta recebida.',
  'Apply a simple structure to write better requests to a generative AI, and refine results based on the response received.', 3)
RETURNING id INTO v_m3_id;

INSERT INTO academy_modules (course_id, title_pt, title_en, objectives_pt, objectives_en, "order")
VALUES (v_course_id, 'Automação de processos', 'Process automation',
  'Reconhecer quais processos de um negócio são bons candidatos a automação com apoio de IA, e avaliar seu custo-benefício.',
  'Recognize which business processes are good candidates for AI-assisted automation, and assess their cost-benefit.', 4)
RETURNING id INTO v_m4_id;

INSERT INTO academy_modules (course_id, title_pt, title_en, objectives_pt, objectives_en, "order")
VALUES (v_course_id, 'Uso responsável de IA', 'Responsible AI use',
  'Reconhecer os principais riscos do uso de IA em um negócio (viés, alucinação, privacidade, dependência excessiva) e aplicar uma checklist de uso responsável.',
  'Recognize the main risks of using AI in a business (bias, hallucination, privacy, over-reliance) and apply a responsible-use checklist.', 5)
RETURNING id INTO v_m5_id;

INSERT INTO academy_modules (course_id, title_pt, title_en, objectives_pt, objectives_en, "order")
VALUES (v_course_id, 'Projeto prático', 'Practical project',
  'Consolidar o aprendizado do curso em um projeto único e aplicável ao seu próprio negócio.',
  'Consolidate the course''s learning into a single project applicable to your own business.', 6)
RETURNING id INTO v_m6_id;

-- ---------------------------------------------------------------------
-- Aulas
-- ---------------------------------------------------------------------

INSERT INTO academy_lessons (module_id, slug, title_pt, title_en, content_pt, content_en, materials, production_notes, status, "order")
VALUES (
  v_m1_id,
  'o-que-e-inteligencia-artificial',
  'O que é Inteligência Artificial',
  'What is Artificial Intelligence',
$pg$## Objetivos desta aula
- Entender o que é inteligência artificial, aprendizado de máquina (machine learning) e IA generativa — e como esses três termos se relacionam.
- Reconhecer, com exemplos do dia a dia, onde a IA já está presente em ferramentas que você provavelmente já usa.
- Diferenciar o que a IA atual faz bem do que ainda exige supervisão humana.

## O que é, de fato, inteligência artificial

Inteligência artificial (IA) é o nome que damos a sistemas de computador capazes de executar tarefas que, até pouco tempo atrás, exigiam julgamento humano: reconhecer uma imagem, traduzir um texto, sugerir a próxima palavra de uma frase, prever a demanda de um produto. Não é "um computador pensando" como uma pessoa pensa — é, na prática, um sistema que aprendeu padrões a partir de grandes quantidades de dados e os usa para fazer previsões ou gerar respostas novas.

Dentro desse guarda-chuva, **machine learning (aprendizado de máquina)** é a técnica mais usada hoje: em vez de um programador escrever regra por regra ("se o e-mail contém a palavra X, é spam"), o sistema recebe milhares de exemplos já classificados e aprende sozinho os padrões que separam um caso do outro.

Mais recentemente, surgiu a **IA generativa** — modelos treinados para não apenas classificar ou prever, mas para **criar** conteúdo novo: texto, imagem, código, áudio. É a tecnologia por trás de assistentes de IA. A IA generativa não "sabe" fatos da forma como um banco de dados sabe — ela prevê, palavra por palavra, qual é a sequência mais provável dado o que foi pedido, com base em tudo que "processou" durante o treinamento.

## Onde a IA já está no seu dia a dia

Você provavelmente já usa IA sem perceber: o corretor ortográfico do celular, as recomendações de vídeo ou produto, o filtro de spam do e-mail, o reconhecimento facial para desbloquear o celular, o GPS recalculando a rota em tempo real. Em negócios, as aplicações mais comuns hoje são: atendimento ao cliente, geração de conteúdo de marketing, análise de grandes volumes de dados para decisão, automação de tarefas repetitivas e previsão de demanda — algumas delas vamos explorar nas próximas aulas.

## O que a IA faz bem — e o que ainda não

A IA atual é muito boa em: processar grandes volumes de informação rapidamente, encontrar padrões que um humano levaria horas para notar, gerar primeiras versões de textos/imagens/código, e automatizar tarefas repetitivas e bem definidas.

Ela ainda falha ou exige supervisão em: julgamento de contexto ambíguo ou ético, fatos muito específicos ou recentes (pode "alucinar", ou seja, inventar informação com confiança), decisões que exigem responsabilidade legal ou humana, e tarefas que dependem de senso comum fora do que foi treinada.

Por isso, a abordagem mais sensata para um negócio não é "a IA decide tudo" nem "a IA não serve pra nada" — é usar a IA como uma ferramenta que acelera um humano que permanece no controle e na responsabilidade final.

## Exemplo prático

Uma pequena loja de roupas recebe, todo dia, dezenas de mensagens parecidas no WhatsApp perguntando sobre tamanho, prazo de entrega e política de troca. Em vez de responder cada uma do zero, o dono usa um assistente de IA generativa para gerar um rascunho de resposta a partir das perguntas mais comuns — e revisa rapidamente antes de enviar. O tempo de resposta cai, mas a palavra final continua sendo humana.

## Atividade prática

Liste três tarefas repetitivas do seu trabalho ou negócio que você faz, hoje, sempre da mesma forma (por exemplo: responder uma dúvida recorrente, resumir uma reunião, organizar uma planilha). Para cada uma, escreva uma frase descrevendo como você pediria a uma ferramenta de IA generativa para fazer um primeiro rascunho dessa tarefa. Guarde essa lista — você vai usá-la de novo no módulo 6, no projeto prático final do curso.

## Material de revisão e referências
Consulte os links abaixo para aprofundar os conceitos desta aula.$pg$,
$pg$## Lesson objectives
- Understand what artificial intelligence, machine learning and generative AI are — and how these three terms relate to each other.
- Recognize, through everyday examples, where AI is already present in tools you probably already use.
- Tell apart what today's AI does well from what still requires human oversight.

## What artificial intelligence actually is

Artificial intelligence (AI) is the name we give to computer systems capable of performing tasks that, until recently, required human judgment: recognizing an image, translating a text, suggesting the next word in a sentence, forecasting demand for a product. It is not "a computer thinking" the way a person thinks — in practice, it is a system that learned patterns from large amounts of data and uses them to make predictions or generate new responses.

Within that umbrella, **machine learning** is the most used technique today: instead of a programmer writing a rule for every situation ("if the email contains word X, it's spam"), the system receives thousands of already-labeled examples and learns, on its own, the patterns that separate one case from another.

More recently, **generative AI** emerged — models trained not just to classify or predict, but to **create** new content: text, images, code, audio. It's the technology behind AI assistants. Generative AI doesn't "know" facts the way a database does — it predicts, word by word, the most likely sequence given what was asked, based on everything it processed during training.

## Where AI is already part of your daily life

You've probably already used AI without noticing: your phone's spell-checker, video or product recommendations, your email spam filter, face recognition to unlock your phone, GPS recalculating your route in real time. In business, the most common applications today are: customer service, marketing content generation, large-scale data analysis for decision-making, automating repetitive tasks, and demand forecasting — we'll explore some of these in upcoming lessons.

## What AI does well — and what it still doesn't

Today's AI is very good at: processing large volumes of information quickly, finding patterns a human would take hours to notice, generating first drafts of text/images/code, and automating well-defined, repetitive tasks.

It still fails, or needs supervision, with: judgment in ambiguous or ethical contexts, very specific or recent facts (it can "hallucinate," confidently making up information), decisions carrying legal or human responsibility, and tasks that depend on common sense outside its training.

That's why the sensible approach for a business isn't "AI decides everything" nor "AI is useless" — it's using AI as a tool that speeds up a human who stays in control and remains ultimately responsible.

## Practical example

A small clothing store gets dozens of similar WhatsApp messages every day asking about size, delivery time and exchange policy. Instead of answering each one from scratch, the owner uses a generative AI assistant to draft a reply based on the most common questions — and quickly reviews it before sending. Response time drops, but the final word stays human.

## Hands-on activity

List three repetitive tasks from your work or business that you do, today, always the same way (for example: answering a recurring question, summarizing a meeting, organizing a spreadsheet). For each one, write a sentence describing how you would ask a generative AI tool to produce a first draft of that task. Keep this list — you'll use it again in module 6, the course's final practical project.

## Review material and references
See the links below to go deeper into this lesson's concepts.$pg$,
  '[{"label_pt":"OCDE — Princípios de IA","label_en":"OECD — AI Principles","url":"https://oecd.ai"},{"label_pt":"Documentação do Claude (Anthropic)","label_en":"Claude documentation (Anthropic)","url":"https://docs.anthropic.com"}]'::jsonb,
$pg$ROTEIRO — Aula 1.1: O que é Inteligência Artificial
Duração estimada: 7 minutos
Formato: locução em off + telas de apoio (texto/ícones), sem aparição do apresentador.

CENA 1 — Abertura (0:00–0:30)
VISUAL: Logo da Festina Academy, seguido do título da aula sobre o padrão visual do site (azul/dourado).
NARRAÇÃO: "Você provavelmente já usou inteligência artificial hoje, mesmo sem perceber. Nesta aula, vamos entender o que é, de fato, inteligência artificial, machine learning e IA generativa — e por que essa diferença importa para o seu negócio."

CENA 2 — O que é IA (0:30–1:45)
VISUAL: Texto na tela com a definição, ícone simples de um "cérebro" conectado a um "banco de dados".
NARRAÇÃO: "Inteligência artificial é o nome que damos a sistemas de computador capazes de executar tarefas que, até pouco tempo, exigiam julgamento humano — reconhecer uma imagem, traduzir um texto, prever a demanda de um produto. Não é um computador pensando como uma pessoa pensa. Na prática, é um sistema que aprendeu padrões a partir de uma quantidade enorme de dados, e usa esses padrões pra fazer previsões ou gerar respostas novas."

CENA 3 — Machine learning (1:45–3:00)
VISUAL: Comparação lado a lado: à esquerda "Programação tradicional: regra por regra"; à direita "Machine learning: aprende com exemplos".
NARRAÇÃO: "Dentro desse universo, machine learning, ou aprendizado de máquina, é a técnica mais usada hoje. Em vez de um programador escrever uma regra pra cada situação — por exemplo, se o e-mail contém essa palavra, é spam — o sistema recebe milhares de exemplos já classificados, e aprende sozinho os padrões que separam um caso do outro."

CENA 4 — IA generativa (3:00–4:15)
VISUAL: Tela com exemplo ilustrativo de prompt e resposta gerada (texto fictício genérico, sem marca de concorrente).
NARRAÇÃO: "Mais recentemente, surgiu a IA generativa — modelos treinados não só pra classificar, mas pra criar conteúdo novo: texto, imagem, código, áudio. É a tecnologia por trás de assistentes de IA. Ela não sabe fatos como um banco de dados sabe — ela prevê, palavra por palavra, qual é a sequência mais provável, com base em tudo que processou durante o treinamento."

CENA 5 — Onde a IA já está no seu dia a dia (4:15–5:30)
VISUAL: Grade de ícones: corretor ortográfico, recomendação de vídeo, filtro de spam, reconhecimento facial, GPS.
NARRAÇÃO: "Você provavelmente já usa IA sem perceber: o corretor do celular, as recomendações de vídeo, o filtro de spam, o desbloqueio por reconhecimento facial, o GPS recalculando a rota. Em negócios, as aplicações mais comuns hoje são atendimento ao cliente, geração de conteúdo, análise de dados, automação de tarefas repetitivas e previsão de demanda — alguns desses vamos explorar nas próximas aulas."

CENA 6 — O que a IA faz bem, e o que ainda não (5:30–6:30)
VISUAL: Duas colunas: "Faz bem" (processar grandes volumes, encontrar padrões, gerar rascunhos, automatizar tarefas repetitivas) e "Exige supervisão" (julgamento ético, fatos muito específicos, decisões com responsabilidade legal).
NARRAÇÃO: "A IA de hoje é ótima pra processar grandes volumes de informação, encontrar padrões, gerar primeiros rascunhos e automatizar tarefas repetitivas. Mas ainda falha, ou exige supervisão, em julgamento de contexto ambíguo, fatos muito específicos — ela pode alucinar, ou seja, inventar informação com confiança — e decisões que carregam responsabilidade legal ou humana."

CENA 7 — Encerramento e atividade (6:30–7:00)
VISUAL: Texto "Atividade desta aula" com ícone de lista.
NARRAÇÃO: "Antes de seguir pra próxima aula, faça a atividade prática: liste três tarefas repetitivas do seu trabalho que poderiam virar um primeiro rascunho gerado por IA. Guarde essa lista — você vai usá-la de novo lá no final do curso, no projeto prático do módulo 6. Até a próxima aula."

NOTA DE PRODUÇÃO: nenhum arquivo de vídeo real foi gravado ainda. Este roteiro/storyboard é a referência para quando a gravação for viabilizada; até lá, a aula é publicada apenas em formato texto.$pg$,
  'draft',
  1
) RETURNING id INTO v_l1_id;

INSERT INTO academy_lessons (module_id, slug, title_pt, title_en, content_pt, content_en, materials, production_notes, status, "order")
VALUES (
  v_m2_id,
  'ia-no-dia-a-dia-do-negocio',
  'IA no dia a dia do negócio',
  'AI in everyday business',
$pg$## Objetivos desta aula
- Mapear as áreas de um negócio (atendimento, marketing, operações, finanças) onde a IA generativa já ajuda hoje, sem depender de equipe técnica.
- Entender a diferença entre usar uma ferramenta de IA pronta e integrar IA a um sistema.
- Priorizar, no próprio negócio, qual tarefa testar primeiro.

## IA pronta para uso vs. IA integrada a sistemas

Existem dois níveis bem diferentes de "usar IA" em um negócio. O primeiro é abrir um assistente de IA generativa e pedir ajuda para escrever um texto, resumir um documento ou organizar ideias — não exige nada além de uma conta e, em geral, é gratuito ou de baixo custo. O segundo é integrar IA a um sistema já existente (por exemplo, um chatbot que responde automaticamente no WhatsApp da empresa), o que já envolve custo de API, manutenção técnica e, normalmente, apoio de alguém com conhecimento técnico ou de um fornecedor especializado.

Para a maioria dos pequenos e médios negócios, o caminho mais barato e mais rápido para começar é o primeiro: usar ferramentas de IA generativa prontas no dia a dia, sem integração nenhuma.

## Onde aplicar primeiro

**Atendimento ao cliente**: gerar rascunhos de resposta para perguntas frequentes, resumir o histórico de uma conversa longa antes de responder, traduzir uma mensagem de um cliente estrangeiro.

**Marketing e conteúdo**: gerar ideias de posts, rascunhos de legendas, roteiros de vídeo curto, variações de um mesmo anúncio para testar qual converte mais.

**Operações e organização**: resumir uma reunião a partir das anotações, transformar uma lista de tarefas soltas em um plano organizado, revisar a redação de um contrato ou proposta antes de enviar.

**Finanças e dados**: explicar em linguagem simples o que uma planilha de números está mostrando, ajudar a organizar categorias de despesas, gerar um primeiro rascunho de relatório a partir de dados brutos.

Em todos os casos, o padrão é o mesmo: a IA entrega um primeiro rascunho rápido, e uma pessoa revisa, corrige e decide o que vai para frente. Quanto mais específico e bem contextualizado for o pedido feito à IA, melhor é o rascunho — é exatamente isso que o módulo 3 deste curso, sobre engenharia de prompts, ensina a fazer.

## Exemplo prático

Uma clínica de estética recebe, toda semana, perguntas repetidas sobre valores de procedimentos, horários disponíveis e pós-procedimento. A recepcionista usa um assistente de IA para montar um documento com respostas-padrão para as perguntas mais comuns, em um tom de voz alinhado à marca da clínica — e passa a usar esse documento como base, ajustando caso a caso, em vez de redigir cada resposta do zero.

## Atividade prática

Escolha uma área do seu negócio (atendimento, marketing, operações ou finanças) e escreva, em uma frase, uma tarefa específica que você faz hoje manualmente e que poderia virar um primeiro rascunho gerado por IA, revisado por você. Essa escolha vai alimentar o exercício do módulo 6.

## Material de revisão e referências
Consulte os links abaixo para aprofundar os conceitos desta aula.$pg$,
$pg$## Lesson objectives
- Map the areas of a business (service, marketing, operations, finance) where generative AI already helps today, with no technical team required.
- Understand the difference between using a ready-made AI tool and integrating AI into a system.
- Prioritize, within your own business, which task to test first.

## Ready-made AI vs. AI integrated into systems

There are two very different levels of "using AI" in a business. The first is opening a generative AI assistant and asking for help writing a text, summarizing a document, or organizing ideas — it requires nothing beyond an account and is generally free or low-cost. The second is integrating AI into an existing system (for example, a chatbot that automatically replies on the company's WhatsApp), which already involves API cost, technical maintenance, and usually support from someone with technical knowledge or a specialized vendor.

For most small and medium businesses, the cheapest and fastest way to start is the first one: using ready-made generative AI tools day to day, with no integration at all.

## Where to apply it first

**Customer service**: drafting replies to frequently asked questions, summarizing a long conversation history before replying, translating a message from a foreign customer.

**Marketing and content**: generating post ideas, caption drafts, short video scripts, and variations of the same ad to test which converts better.

**Operations and organization**: summarizing a meeting from notes, turning a loose task list into an organized plan, reviewing a contract or proposal's wording before sending it.

**Finance and data**: explaining in plain language what a spreadsheet of numbers shows, helping organize expense categories, generating a first draft report from raw data.

In every case, the pattern is the same: AI delivers a fast first draft, and a person reviews, corrects and decides what moves forward. The more specific and well-contextualized the request made to the AI, the better the draft — which is exactly what module 3 of this course, on prompt engineering, teaches you to do.

## Practical example

An aesthetics clinic gets repeated questions every week about procedure prices, available times and post-procedure care. The receptionist uses an AI assistant to put together a document with standard answers to the most common questions, in a tone of voice aligned with the clinic's brand — and starts using that document as a base, adjusting case by case, instead of writing each reply from scratch.

## Hands-on activity

Pick one area of your business (service, marketing, operations or finance) and write, in one sentence, a specific task you currently do manually that could become a first AI-generated draft, reviewed by you. This choice will feed into the module 6 exercise.

## Review material and references
See the links below to go deeper into this lesson's concepts.$pg$,
  '[{"label_pt":"Sebrae — Tecnologia e inovação para pequenos negócios","label_en":"Sebrae — Technology and innovation for small businesses","url":"https://sebrae.com.br"},{"label_pt":"Documentação do Claude (Anthropic)","label_en":"Claude documentation (Anthropic)","url":"https://docs.anthropic.com"}]'::jsonb,
$pg$ROTEIRO — Aula 2.1: IA no dia a dia do negócio
Duração estimada: 6 minutos
Formato: locução em off + telas de apoio (texto/ícones), sem aparição do apresentador.

CENA 1 — Abertura (0:00–0:25)
VISUAL: Título da aula sobre o padrão visual da Festina Academy.
NARRAÇÃO: "Na aula passada, vimos o que é inteligência artificial. Agora, vamos ver onde ela já pode ajudar, hoje, no dia a dia de um negócio pequeno ou médio — sem precisar de equipe técnica."

CENA 2 — Dois níveis de usar IA (0:25–1:45)
VISUAL: Dois blocos lado a lado: "IA pronta para uso" (ícone de um app/assistente) e "IA integrada a sistemas" (ícone de engrenagens conectadas).
NARRAÇÃO: "Existem dois níveis bem diferentes de usar IA num negócio. O primeiro é abrir um assistente de IA generativa e pedir ajuda pra escrever um texto ou organizar uma ideia — não exige nada além de uma conta, e costuma ser gratuito ou de baixo custo. O segundo é integrar IA a um sistema que já existe, como um chatbot automático no WhatsApp — isso já envolve custo de API, manutenção técnica, e normalmente apoio especializado. Pra maioria dos pequenos negócios, o caminho mais rápido pra começar é o primeiro."

CENA 3 — Atendimento ao cliente (1:45–2:45)
VISUAL: Tela de chat ilustrativa, com mensagens genéricas sem marca real.
NARRAÇÃO: "Em atendimento ao cliente, a IA ajuda a gerar rascunhos de resposta pra perguntas frequentes, resumir uma conversa longa antes de responder, e até traduzir a mensagem de um cliente estrangeiro."

CENA 4 — Marketing e conteúdo (2:45–3:40)
VISUAL: Ícones de post, vídeo curto e anúncio.
NARRAÇÃO: "Em marketing, ajuda a gerar ideias de posts, rascunhos de legenda, roteiros de vídeo curto, e variações de um mesmo anúncio pra testar qual converte mais."

CENA 5 — Operações e finanças (3:40–4:40)
VISUAL: Ícones de planilha, documento e relatório.
NARRAÇÃO: "Em operações, ajuda a resumir uma reunião a partir de anotações soltas, ou organizar uma lista de tarefas bagunçada. Em finanças, ajuda a explicar em linguagem simples o que uma planilha de números está mostrando, ou gerar um primeiro rascunho de relatório a partir de dados que já existem."

CENA 6 — O padrão comum (4:40–5:30)
VISUAL: Fluxo simples na tela: "Pedido específico → Rascunho da IA → Revisão humana → Resultado final."
NARRAÇÃO: "Repare que o padrão se repete em todas as áreas: a IA entrega um primeiro rascunho rápido, e uma pessoa revisa, corrige, e decide o que vai pra frente. E quanto mais específico for o pedido feito à IA, melhor é esse rascunho — isso é exatamente o que a aula do módulo 3, sobre engenharia de prompts, vai te ensinar a fazer."

CENA 7 — Encerramento e atividade (5:30–6:00)
VISUAL: Texto "Atividade desta aula".
NARRAÇÃO: "Pra fechar, escolha uma área do seu negócio e escreva uma frase descrevendo uma tarefa específica que poderia virar um rascunho gerado por IA, revisado por você. Guarde essa escolha — ela também vai alimentar o projeto final do curso. Nos vemos na próxima aula, sobre engenharia de prompts."

NOTA DE PRODUÇÃO: mesma observação da aula 1 — roteiro pronto para gravação futura; aula publicada em texto até lá.$pg$,
  'draft',
  1
) RETURNING id INTO v_l2_id;

INSERT INTO academy_lessons (module_id, slug, title_pt, title_en, content_pt, content_en, materials, status, "order")
VALUES (
  v_m3_id,
  'fundamentos-de-engenharia-de-prompts',
  'Fundamentos de engenharia de prompts',
  'Prompt engineering fundamentals',
$pg$## Objetivos desta aula
- Entender o que é um prompt e por que a forma de pedir muda o resultado de uma IA generativa.
- Aplicar uma estrutura simples (contexto, tarefa, formato, restrições) para escrever pedidos melhores.
- Revisar e refinar um prompt a partir do resultado recebido, em vez de aceitar a primeira resposta.

## O que é um prompt, e por que ele importa tanto

Um prompt é, simplesmente, a instrução que você dá a uma IA generativa. A diferença entre um prompt vago ("escreva um texto sobre marketing") e um prompt bem construído pode ser a diferença entre um rascunho genérico, que você vai reescrever do zero, e um rascunho quase pronto para usar. **Engenharia de prompts** é o nome dado à prática — simples, mas que exige atenção — de estruturar esse pedido para obter o resultado mais útil possível.

## Uma estrutura simples: contexto, tarefa, formato, restrições

**Contexto**: quem é você, para quem é o conteúdo, qual é a situação. ("Eu sou dona de uma loja de roupas femininas em uma cidade pequena, meu público é de 25 a 45 anos.")

**Tarefa**: o que exatamente você quer que a IA faça. ("Escreva três legendas de Instagram anunciando a nova coleção de verão.")

**Formato**: como o resultado deve se parecer. ("Cada legenda com no máximo 3 linhas, tom descontraído, terminando com uma chamada para ação.")

**Restrições**: o que evitar, ou regras específicas. ("Não use emojis em excesso, não mencione preço, use português do Brasil.")

Juntando os quatro elementos, o prompt completo fica muito mais próximo do que você precisa do que a versão vaga do início.

## Refinar é parte do processo

Raramente a primeira resposta é perfeita — e tudo bem. O jeito mais eficiente de usar uma IA generativa não é tentar escrever o "prompt perfeito" de uma vez, mas sim tratar a conversa como um ciclo: peça, avalie o resultado, e refine pedindo ajustes específicos ("deixe mais formal", "troque o exemplo do segundo parágrafo", "reduza pela metade"). Isso costuma ser mais rápido do que reescrever o prompt inteiro do zero.

## Exemplo prático

Um prompt vago — "me ajuda a escrever um e-mail para um cliente atrasado" — tende a gerar um texto genérico. Um prompt estruturado — contexto de gerente financeiro de uma prestadora de serviços B2B, tarefa de escrever um e-mail de cobrança para um cliente com 15 dias de atraso, formato de tom profissional mas não agressivo com no máximo 120 palavras, e restrição de oferecer parcelamento em até 3x — tende a gerar um texto que precisa de poucos ajustes antes de ser enviado.

## Atividade prática

Pegue uma das tarefas que você listou nos módulos 1 ou 2 e escreva um prompt completo para ela, usando a estrutura contexto + tarefa + formato + restrições. Teste esse prompt em qualquer assistente de IA generativa que você tenha acesso e observe a diferença em relação a um pedido vago sobre o mesmo tema.

## Material de revisão e referências
Consulte o link abaixo para aprofundar os conceitos desta aula.$pg$,
$pg$## Lesson objectives
- Understand what a prompt is and why the way you ask changes a generative AI's output.
- Apply a simple structure (context, task, format, constraints) to write better requests.
- Review and refine a prompt based on the result received, instead of accepting the first answer.

## What a prompt is, and why it matters so much

A prompt is simply the instruction you give a generative AI. The difference between a vague prompt ("write a text about marketing") and a well-built one can be the difference between a generic draft you'll rewrite from scratch, and a draft that's almost ready to use. **Prompt engineering** is the name given to the practice — simple, but one that requires attention — of structuring that request to get the most useful result possible.

## A simple structure: context, task, format, constraints

**Context**: who you are, who the content is for, what the situation is. ("I own a women's clothing store in a small town, my audience is 25 to 45 years old.")

**Task**: exactly what you want the AI to do. ("Write three Instagram captions announcing the new summer collection.")

**Format**: what the result should look like. ("Each caption at most 3 lines, casual tone, ending with a call to action.")

**Constraints**: what to avoid, or specific rules. ("Don't overuse emojis, don't mention price, use Brazilian Portuguese.")

Putting the four elements together, the full prompt gets much closer to what you need than the vague version from the start.

## Refining is part of the process

The first answer is rarely perfect — and that's fine. The most efficient way to use a generative AI isn't trying to write the "perfect prompt" on the first try, but treating the conversation as a cycle: ask, evaluate the result, and refine by requesting specific adjustments ("make it more formal," "swap the example in the second paragraph," "cut it in half"). That's usually faster than rewriting the whole prompt from scratch.

## Practical example

A vague prompt — "help me write an email to a late customer" — tends to produce a generic text. A structured prompt — with the context of a financial manager at a B2B service provider, the task of writing a collection email for a customer 15 days late, a professional-but-not-aggressive tone capped at 120 words, and a constraint to offer installments up to 3x — tends to produce a text that needs few adjustments before sending.

## Hands-on activity

Take one of the tasks you listed in modules 1 or 2 and write a full prompt for it, using the context + task + format + constraints structure. Test this prompt on any generative AI assistant you have access to and notice the difference compared to a vague request on the same topic.

## Review material and references
See the link below to go deeper into this lesson's concepts.$pg$,
  '[{"label_pt":"Anthropic — Guia de engenharia de prompts","label_en":"Anthropic — Prompt engineering guide","url":"https://docs.anthropic.com"}]'::jsonb,
  'draft',
  1
) RETURNING id INTO v_l3_id;

INSERT INTO academy_lessons (module_id, slug, title_pt, title_en, content_pt, content_en, materials, status, "order")
VALUES (
  v_m4_id,
  'automacao-de-processos-com-ia',
  'Automação de processos com IA',
  'Process automation with AI',
$pg$## Objetivos desta aula
- Entender a diferença entre automação tradicional (regras fixas) e automação com IA (decisões baseadas em padrões/contexto).
- Reconhecer os processos mais indicados para começar a automatizar em um negócio pequeno ou médio.
- Avaliar, de forma simples, o custo-benefício de automatizar uma tarefa antes de investir tempo ou dinheiro nisso.

## Automação tradicional vs. automação com IA

Automatizar não é novidade — planilhas com fórmulas, respostas automáticas de e-mail e sistemas que disparam um boleto todo mês já são automação "tradicional": seguem uma regra fixa, sempre igual. O que a IA generativa adiciona é a capacidade de lidar com situações que não têm uma regra fixa: resumir um texto que nunca foi visto antes, responder uma pergunta com as próprias palavras do cliente, decidir qual de três categorias um chamado de suporte se encaixa melhor. Ferramentas de automação sem código hoje permitem conectar um gatilho (por exemplo, "um novo e-mail chegou") a uma etapa de IA (por exemplo, "resuma esse e-mail e classifique a urgência") e depois a uma ação (por exemplo, "crie uma tarefa no sistema de gestão") — sem precisar programar do zero.

## Processos bons candidatos a começar

Um processo é um bom candidato para automação quando ele é: **repetitivo** (acontece com frequência, não é uma exceção rara), **bem definido** (você consegue explicar os passos com clareza) e **de baixo risco** (um erro ocasional não compromete financeiro, jurídico ou a reputação da empresa). Exemplos típicos: triagem inicial de mensagens recebidas, organização de arquivos/documentos recebidos por e-mail, geração de relatórios periódicos a partir de dados que já existem em algum sistema, e resposta inicial a dúvidas muito frequentes antes de escalar para um humano.

## Avaliando custo-benefício antes de automatizar

Antes de investir tempo configurando uma automação, vale perguntar: quanto tempo essa tarefa consome por semana, hoje? Quantas pessoas ela envolve? Qual é o custo de um erro, se a automação falhar uma vez? Se a resposta for "poucos minutos por semana, baixo risco", talvez não valha o esforço de automatizar ainda — o ganho é pequeno. Se for "várias horas por semana, baixo risco de erro", é um ótimo candidato.

## Exemplo prático

Uma imobiliária recebe, por e-mail, dezenas de solicitações de visita a imóveis por dia. Uma automação simples lê o e-mail recebido, usa IA para identificar qual imóvel está sendo mencionado e qual é a disponibilidade de horário do cliente, e cria automaticamente uma tarefa no sistema de agenda da equipe comercial — sem que ninguém precise ler e digitar essas informações manualmente.

## Atividade prática

Escolha um processo do seu negócio e avalie-o pelos três critérios (repetitivo, bem definido, baixo risco). Se ele passar nos três, descreva em até três frases como seria o fluxo de uma automação para esse processo (gatilho, etapa de IA se houver, e ação final).

## Material de revisão e referências
Consulte os links abaixo para aprofundar os conceitos desta aula.$pg$,
$pg$## Lesson objectives
- Understand the difference between traditional automation (fixed rules) and AI-assisted automation (decisions based on patterns/context).
- Recognize the processes best suited to start automating in a small or medium business.
- Assess, in a simple way, the cost-benefit of automating a task before investing time or money in it.

## Traditional automation vs. AI-assisted automation

Automation isn't new — spreadsheets with formulas, automatic email replies, and systems that issue a monthly invoice are already "traditional" automation: they follow a fixed rule, always the same. What generative AI adds is the ability to handle situations that don't have a fixed rule: summarizing a text never seen before, answering a question in the customer's own words, deciding which of three categories a support ticket fits best. No-code automation tools today let you connect a trigger (e.g., "a new email arrived") to an AI step (e.g., "summarize this email and classify its urgency") and then to an action (e.g., "create a task in the management system") — without coding from scratch.

## Good candidate processes to start with

A process is a good automation candidate when it is: **repetitive** (happens frequently, not a rare exception), **well defined** (you can explain the steps clearly) and **low risk** (an occasional error doesn't compromise finances, legal standing or reputation). Typical examples: initial triage of incoming messages, organizing files/documents received by email, generating periodic reports from data that already exists in some system, and an initial response to very frequent questions before escalating to a human.

## Assessing cost-benefit before automating

Before investing time setting up an automation, it's worth asking: how much time does this task consume per week, today? How many people does it involve? What's the cost of an error, if the automation fails once? If the answer is "a few minutes a week, low risk," it may not be worth automating yet — the gain is small. If it's "several hours a week, low risk of error," it's a great candidate.

## Practical example

A real estate agency receives dozens of property visit requests by email every day. A simple automation reads the incoming email, uses AI to identify which property is being mentioned and the customer's available time slots, and automatically creates a task in the sales team's schedule system — without anyone needing to read and type this information manually.

## Hands-on activity

Pick a process from your business and assess it against the three criteria (repetitive, well defined, low risk). If it passes all three, describe in up to three sentences what an automation flow for that process would look like (trigger, AI step if any, and final action).

## Review material and references
See the links below to go deeper into this lesson's concepts.$pg$,
  '[{"label_pt":"Zapier — Automação sem código","label_en":"Zapier — No-code automation","url":"https://zapier.com"},{"label_pt":"Make — Automação visual de processos","label_en":"Make — Visual process automation","url":"https://www.make.com"}]'::jsonb,
  'draft',
  1
) RETURNING id INTO v_l4_id;

INSERT INTO academy_lessons (module_id, slug, title_pt, title_en, content_pt, content_en, materials, status, "order")
VALUES (
  v_m5_id,
  'uso-responsavel-e-etico-da-ia',
  'Uso responsável e ético da IA',
  'Responsible and ethical AI use',
$pg$## Objetivos desta aula
- Reconhecer os principais riscos do uso de IA em um negócio: viés, alucinação (informação inventada), privacidade de dados e dependência excessiva.
- Entender, em linhas gerais, o que a LGPD exige quando dados pessoais de clientes passam por ferramentas de IA.
- Aplicar uma checklist simples antes de publicar ou enviar qualquer conteúdo gerado por IA.

## Os quatro riscos mais comuns

**Viés**: um modelo de IA aprende a partir de dados existentes — e se esses dados refletem desigualdades ou estereótipos da sociedade, o modelo pode reproduzi-los (por exemplo, em descrições de cargos, imagens geradas, ou sugestões de contratação). É importante revisar criticamente, principalmente em conteúdos sobre pessoas.

**Alucinação**: uma IA generativa pode produzir uma informação com total confiança e ela simplesmente estar errada — um número, uma citação, uma lei que não existe daquela forma. Nunca publique um dado factual gerado por IA (estatística, lei, citação) sem conferir a fonte original.

**Privacidade de dados**: enviar dados pessoais de clientes (CPF, telefone, histórico de saúde, dados financeiros) para uma ferramenta de IA genérica pode envolver riscos sob a LGPD (Lei Geral de Proteção de Dados), dependendo de como a ferramenta trata e armazena essas informações. Antes de colar dados reais de clientes em qualquer ferramenta, vale verificar a política de privacidade dela e, na dúvida, usar dados fictícios ou anonimizados para testar.

**Dependência excessiva**: usar IA para acelerar um rascunho é diferente de terceirizar completamente o julgamento — decisões que têm peso legal, financeiro ou que afetam diretamente uma pessoa (demitir, negar um serviço, definir um preço individual) não devem ser delegadas inteiramente a uma IA.

## O que a LGPD pede, em linhas gerais

A LGPD exige que o uso de dados pessoais tenha uma finalidade clara, seja informado ao titular dos dados, e seja protegido de forma adequada. Isso vale também quando esses dados passam por uma ferramenta de IA: a empresa continua responsável pelo que acontece com o dado, mesmo que o processamento tenha sido feito por um sistema automatizado. Na prática, para um negócio pequeno, o mais importante costuma ser: evitar colar dados pessoais reais e sensíveis em ferramentas de IA genéricas sem necessidade, e verificar se a ferramenta usada tem política de privacidade compatível com a legislação brasileira.

## Checklist antes de publicar algo gerado por IA
1. Os fatos, números e citações foram conferidos em uma fonte confiável?
2. O conteúdo foi revisado por uma pessoa, e não só copiado e colado?
3. Nenhum dado pessoal sensível de cliente foi inserido na ferramenta para gerar esse conteúdo?
4. O conteúdo foi revisado quanto a estereótipos ou generalizações indevidas?
5. Alguém assume a responsabilidade final por esse conteúdo, como assumiria se tivesse escrito sozinho?

## Exemplo prático

Uma empresa pediu a uma IA generativa um texto institucional citando uma pesquisa específica sobre o setor — mas, ao tentar localizar a fonte original antes de publicar, seguindo a checklist, a equipe de marketing percebeu que a pesquisa citada não existia com aquele título exato. O texto foi reescrito sem a citação inventada.

## Atividade prática

Pegue o prompt que você escreveu na atividade do módulo 3 e aplique a checklist das 5 perguntas acima ao resultado gerado. Anote se alguma pergunta te fez revisar ou descartar parte do conteúdo.

## Material de revisão e referências
Consulte os links abaixo para aprofundar os conceitos desta aula.$pg$,
$pg$## Lesson objectives
- Recognize the main risks of using AI in a business: bias, hallucination (made-up information), data privacy, and over-reliance.
- Understand, in general terms, what Brazil's LGPD requires when customers' personal data passes through AI tools.
- Apply a simple checklist before publishing or sending any AI-generated content.

## The four most common risks

**Bias**: an AI model learns from existing data — and if that data reflects society's inequalities or stereotypes, the model can reproduce them (for example, in job descriptions, generated images, or hiring suggestions). Critical review matters most in content about people.

**Hallucination**: a generative AI can produce information with full confidence that is simply wrong — a number, a quote, a law that doesn't exist that way. Never publish an AI-generated factual claim (statistic, law, quote) without checking the original source.

**Data privacy**: sending customers' personal data (ID numbers, phone, health history, financial data) to a generic AI tool can carry risks under the LGPD (Brazil's data protection law), depending on how that tool handles and stores the information. Before pasting real customer data into any tool, check its privacy policy and, when in doubt, use fictional or anonymized data for testing.

**Over-reliance**: using AI to speed up a draft is different from fully outsourcing judgment — decisions carrying legal or financial weight, or that directly affect a person (firing, denying a service, setting an individual price), should not be fully delegated to an AI.

## What the LGPD requires, in general terms

The LGPD requires that the use of personal data have a clear purpose, be disclosed to the data subject, and be adequately protected. That also applies when that data passes through an AI tool: the company remains responsible for what happens to the data, even if the processing was done by an automated system. In practice, for a small business, the most important things are usually: avoiding pasting real, sensitive personal data into generic AI tools unnecessarily, and checking whether the tool used has a privacy policy compatible with Brazilian law.

## Checklist before publishing anything AI-generated
1. Were the facts, numbers and quotes checked against a reliable source?
2. Was the content reviewed by a person, not just copied and pasted?
3. Was no sensitive personal customer data entered into the tool to generate this content?
4. Was the content reviewed for stereotypes or improper generalizations?
5. Does someone take final responsibility for this content, as they would if they had written it alone?

## Practical example

A company asked a generative AI for institutional copy citing a specific industry study — but, while trying to locate the original source before publishing, following the checklist, the marketing team realized the cited study didn't exist under that exact title. The text was rewritten without the made-up citation.

## Hands-on activity

Take the prompt you wrote in the module 3 activity and apply the 5-question checklist above to the result it generated. Note whether any question made you revise or discard part of the content.

## Review material and references
See the links below to go deeper into this lesson's concepts.$pg$,
  '[{"label_pt":"ANPD — Autoridade Nacional de Proteção de Dados","label_en":"ANPD — Brazilian Data Protection Authority","url":"https://www.gov.br/anpd/pt-br"},{"label_pt":"OCDE — Princípios de IA","label_en":"OECD — AI Principles","url":"https://oecd.ai"}]'::jsonb,
  'draft',
  1
) RETURNING id INTO v_l5_id;

INSERT INTO academy_lessons (module_id, slug, title_pt, title_en, content_pt, content_en, materials, status, "order")
VALUES (
  v_m6_id,
  'projeto-pratico-aplique-o-que-aprendeu',
  'Projeto prático — aplique o que aprendeu',
  'Practical project — apply what you learned',
$pg$## Objetivos desta aula
- Consolidar, em um único projeto, o que foi aprendido nos cinco módulos anteriores.
- Produzir um artefato real e aplicável ao seu próprio negócio: um prompt estruturado, testado, revisado com a checklist de uso responsável.
- Definir um próximo passo concreto para continuar aplicando IA no negócio depois do curso.

## Juntando tudo o que você já construiu

Ao longo deste curso, você já:
- Listou três tarefas repetitivas do seu trabalho (módulo 1).
- Escolheu uma tarefa específica de uma área do negócio para testar com IA (módulo 2).
- Escreveu um prompt estruturado (contexto + tarefa + formato + restrições) para essa tarefa (módulo 3).
- Esboçou o fluxo de uma possível automação (módulo 4).
- Revisou um resultado gerado por IA com a checklist de uso responsável (módulo 5).

Este módulo final não ensina conteúdo novo — ele pede que você junte essas peças em um projeto único e aplicável.

## O projeto prático, passo a passo

**Passo 1 — Escolha final**: entre as tarefas que você listou, escolha uma (pode ser a mesma dos módulos anteriores, ou outra que você identificou como ainda mais relevante).

**Passo 2 — Prompt final**: escreva a versão final do prompt para essa tarefa, usando a estrutura do módulo 3, e refine pelo menos uma vez a partir do primeiro resultado recebido.

**Passo 3 — Revisão responsável**: rode a checklist de 5 perguntas do módulo 5 sobre o resultado final.

**Passo 4 — Decisão sobre automação**: decida, com base no módulo 4, se essa tarefa é ou não um bom candidato para virar uma automação recorrente, e não só um uso pontual.

**Passo 5 — Próximo passo**: escreva, em uma frase, o que você vai fazer na próxima semana para começar a aplicar isso de verdade no seu negócio.

## Exemplo prático (projeto concluído, como referência)

Uma consultora de RH escolheu a tarefa de resumir currículos recebidos para a triagem inicial de uma vaga. Escreveu um prompt com contexto (perfil da vaga), tarefa (resumir pontos fortes e lacunas de cada currículo em relação aos requisitos), formato (lista de 5 pontos por candidato) e restrições (não inferir idade, gênero ou outras características protegidas a partir do nome ou foto). Revisou o resultado com a checklist, e ajustou o prompt para reforçar a restrição de não inferir características pessoais, depois de notar um viés no primeiro teste. Decidiu que, por envolver decisões sobre pessoas, não automatizaria totalmente o processo — a IA gera o resumo, mas uma pessoa sempre decide quem avança.

## Atividade final

Entregue, como conclusão do curso, os cinco passos acima preenchidos com o seu próprio caso. Não existe correção automática para esta atividade — ela é sua ferramenta de trabalho, não uma prova.

## Material de revisão e referências
Revise os materiais de referência dos módulos 1 a 5 conforme a necessidade do seu projeto específico.$pg$,
$pg$## Lesson objectives
- Consolidate, in a single project, what was learned across the five previous modules.
- Produce a real artifact applicable to your own business: a structured prompt, tested and reviewed with the responsible-use checklist.
- Define a concrete next step to keep applying AI in your business after the course.

## Putting together what you've already built

Throughout this course, you have already:
- Listed three repetitive tasks from your work (module 1).
- Chosen a specific task from a business area to test with AI (module 2).
- Written a structured prompt (context + task + format + constraints) for that task (module 3).
- Sketched the flow of a possible automation (module 4).
- Reviewed an AI-generated result with the responsible-use checklist (module 5).

This final module doesn't teach new content — it asks you to bring these pieces together into one applicable project.

## The practical project, step by step

**Step 1 — Final choice**: among the tasks you listed, pick one (it can be the same one from previous modules, or another you've identified as even more relevant).

**Step 2 — Final prompt**: write the final version of the prompt for that task, using the module 3 structure, and refine it at least once based on the first result received.

**Step 3 — Responsible review**: run the module 5 five-question checklist over the final result.

**Step 4 — Automation decision**: decide, based on module 4, whether this task is or isn't a good candidate to become a recurring automation, rather than just a one-off use.

**Step 5 — Next step**: write, in one sentence, what you'll do next week to start really applying this in your business.

## Practical example (completed project, as a reference)

An HR consultant chose the task of summarizing resumes received for an initial job screening. She wrote a prompt with context (the role's profile), task (summarize each resume's strengths and gaps against the requirements), format (a 5-point list per candidate) and constraints (do not infer age, gender or other protected characteristics from name or photo). She reviewed the result with the checklist, and adjusted the prompt to reinforce the constraint against inferring personal characteristics, after noticing bias in the first test. She decided that, since the process involved decisions about people, she would not fully automate it — the AI generates the summary, but a person always decides who moves forward.

## Final activity

Submit, as the course's conclusion, the five steps above filled in with your own case. There's no automatic grading for this activity — it's a working tool for you, not a test.

## Review material and references
Revisit the modules 1 to 5 reference materials as needed for your specific project.$pg$,
  '[]'::jsonb,
  'draft',
  1
) RETURNING id INTO v_l6_id;

-- ---------------------------------------------------------------------
-- Quiz (3 perguntas por aula, gabarito protegido por GRANT — ver 123_festina_academy.sql)
-- ---------------------------------------------------------------------

INSERT INTO academy_quiz_questions (course_id, lesson_id, question_pt, options, correct_option_id, explanation_pt, "order") VALUES
(v_course_id, v_l1_id,
  'O que melhor descreve machine learning (aprendizado de máquina)?',
  '[{"id":"a","text_pt":"Um programador escreve manualmente uma regra para cada situação possível."},{"id":"b","text_pt":"Um sistema aprende padrões a partir de grandes quantidades de dados de exemplo, em vez de seguir regras escritas manualmente."},{"id":"c","text_pt":"Um robô físico que simula o raciocínio humano passo a passo."},{"id":"d","text_pt":"Uma base de dados que armazena todas as respostas possíveis já prontas."}]'::jsonb,
  'b',
  'Machine learning é, por definição, aprender padrões a partir de exemplos, não seguir regras fixas escritas à mão.',
  1),
(v_course_id, v_l1_id,
  'Qual é uma limitação real da IA generativa atual, mencionada na aula?',
  '[{"id":"a","text_pt":"Ela nunca consegue gerar um texto coerente."},{"id":"b","text_pt":"Ela pode alucinar, ou seja, gerar uma informação incorreta com aparência de confiança."},{"id":"c","text_pt":"Ela só funciona para imagens, nunca para texto."},{"id":"d","text_pt":"Ela exige sempre conexão com um banco de dados específico da empresa."}]'::jsonb,
  'b',
  'Alucinação é quando a IA generativa produz uma informação inventada com total confiança, por isso fatos gerados por IA sempre devem ser conferidos.',
  2),
(v_course_id, v_l1_id,
  'Segundo a aula, qual é a abordagem mais sensata para usar IA em um negócio?',
  '[{"id":"a","text_pt":"Deixar a IA decidir tudo sozinha, sem revisão humana."},{"id":"b","text_pt":"Não usar IA em nenhuma hipótese, por ser arriscado."},{"id":"c","text_pt":"Usar a IA para acelerar o trabalho, mantendo uma pessoa responsável pela revisão e decisão final."},{"id":"d","text_pt":"Usar a IA apenas para tarefas de programação."}]'::jsonb,
  'c',
  'A aula defende usar a IA como acelerador, com um humano sempre no controle e na responsabilidade final.',
  3),
(v_course_id, v_l2_id,
  'Qual é a principal diferença entre usar uma ferramenta de IA pronta e integrar IA a um sistema?',
  '[{"id":"a","text_pt":"Não há diferença, são a mesma coisa."},{"id":"b","text_pt":"Integrar a um sistema costuma envolver custo de API e suporte técnico; usar uma ferramenta pronta geralmente não."},{"id":"c","text_pt":"Ferramentas prontas só funcionam para grandes empresas."},{"id":"d","text_pt":"Integração a sistemas é sempre gratuita e mais simples que uma ferramenta pronta."}]'::jsonb,
  'b',
  'Integrar IA a um sistema já existente normalmente exige orçamento e apoio técnico, enquanto uma ferramenta pronta pode ser usada direto por qualquer pessoa.',
  1),
(v_course_id, v_l2_id,
  'Qual destas é citada na aula como uma aplicação de IA em atendimento ao cliente?',
  '[{"id":"a","text_pt":"Prever o clima da próxima semana."},{"id":"b","text_pt":"Gerar rascunhos de resposta para perguntas frequentes."},{"id":"c","text_pt":"Calcular o imposto de renda da empresa automaticamente."},{"id":"d","text_pt":"Substituir totalmente a equipe de atendimento sem revisão."}]'::jsonb,
  'b',
  'A aula cita a geração de rascunhos de resposta como uma das aplicações mais comuns de IA em atendimento ao cliente.',
  2),
(v_course_id, v_l2_id,
  'Qual é o padrão comum, segundo a aula, nas aplicações de IA em um negócio?',
  '[{"id":"a","text_pt":"A IA decide e executa sozinha, sem qualquer revisão."},{"id":"b","text_pt":"A IA gera um primeiro rascunho rápido, e uma pessoa revisa e decide o que segue adiante."},{"id":"c","text_pt":"A IA só é útil em finanças, nunca em marketing ou atendimento."},{"id":"d","text_pt":"A IA deve ser usada apenas uma vez por mês."}]'::jsonb,
  'b',
  'O padrão descrito na aula se repete em todas as áreas: rascunho rápido da IA, seguido de revisão humana.',
  3),
(v_course_id, v_l3_id,
  'Quais são os quatro elementos da estrutura de prompt ensinada na aula?',
  '[{"id":"a","text_pt":"Título, autor, data e assinatura."},{"id":"b","text_pt":"Contexto, tarefa, formato e restrições."},{"id":"c","text_pt":"Introdução, desenvolvimento, conclusão e referências."},{"id":"d","text_pt":"Pergunta, resposta, exemplo e nota de rodapé."}]'::jsonb,
  'b',
  'A estrutura ensinada na aula é contexto, tarefa, formato e restrições.',
  1),
(v_course_id, v_l3_id,
  'Por que um prompt vago tende a gerar um resultado pior do que um prompt estruturado?',
  '[{"id":"a","text_pt":"Porque a IA se recusa a responder prompts vagos."},{"id":"b","text_pt":"Porque, sem contexto e restrições claras, a IA precisa adivinhar o que foi pedido, gerando algo genérico."},{"id":"c","text_pt":"Porque prompts vagos sempre geram erro técnico."},{"id":"d","text_pt":"Porque prompts longos são sempre proibidos pelas ferramentas de IA."}]'::jsonb,
  'b',
  'Sem contexto e restrições, a IA tem menos informação para produzir um resultado específico, o que tende a gerar respostas genéricas.',
  2),
(v_course_id, v_l3_id,
  'Qual é a forma mais eficiente de melhorar uma resposta de IA que não ficou boa na primeira tentativa, segundo a aula?',
  '[{"id":"a","text_pt":"Desistir da ferramenta e fazer tudo manualmente."},{"id":"b","text_pt":"Reescrever o prompt inteiro do zero a cada tentativa."},{"id":"c","text_pt":"Pedir ajustes específicos sobre o resultado recebido, tratando a conversa como um ciclo de refinamento."},{"id":"d","text_pt":"Repetir exatamente o mesmo prompt várias vezes até mudar sozinho."}]'::jsonb,
  'c',
  'A aula recomenda tratar a interação como um ciclo de refinamento, pedindo ajustes específicos em vez de recomeçar do zero.',
  3),
(v_course_id, v_l4_id,
  'O que diferencia a automação com IA da automação tradicional (baseada em regras fixas)?',
  '[{"id":"a","text_pt":"A automação com IA não pode ser configurada sem programação."},{"id":"b","text_pt":"A automação com IA consegue lidar com situações que não seguem uma regra fixa e previsível."},{"id":"c","text_pt":"Automação tradicional sempre envolve inteligência artificial."},{"id":"d","text_pt":"Não existe diferença real entre as duas."}]'::jsonb,
  'b',
  'A automação com IA lida com situações sem regra fixa, como resumir um texto nunca visto antes, o que a diferencia da automação tradicional.',
  1),
(v_course_id, v_l4_id,
  'Segundo a aula, quais são as três características de um bom candidato a automação?',
  '[{"id":"a","text_pt":"Caro, lento e arriscado."},{"id":"b","text_pt":"Repetitivo, bem definido e de baixo risco."},{"id":"c","text_pt":"Raro, ambíguo e de alto risco financeiro."},{"id":"d","text_pt":"Manual, criativo e imprevisível."}]'::jsonb,
  'b',
  'Um bom candidato a automação é repetitivo, bem definido e de baixo risco, segundo a aula.',
  2),
(v_course_id, v_l4_id,
  'Antes de automatizar um processo, qual pergunta a aula recomenda fazer?',
  '[{"id":"a","text_pt":"Quantos funcionários a empresa tem no total?"},{"id":"b","text_pt":"Quanto tempo a tarefa consome por semana e qual o custo de um eventual erro?"},{"id":"c","text_pt":"Qual é a cor do logotipo da empresa?"},{"id":"d","text_pt":"Quantos concorrentes a empresa tem no mercado?"}]'::jsonb,
  'b',
  'A aula recomenda avaliar o tempo consumido pela tarefa e o custo de um eventual erro antes de automatizar.',
  3),
(v_course_id, v_l5_id,
  'O que é alucinação no contexto de IA generativa?',
  '[{"id":"a","text_pt":"Quando a IA trava e para de funcionar."},{"id":"b","text_pt":"Quando a IA gera uma informação incorreta ou inventada com aparência de confiança."},{"id":"c","text_pt":"Quando a IA copia exatamente um texto já existente na internet."},{"id":"d","text_pt":"Quando a IA recusa um pedido do usuário."}]'::jsonb,
  'b',
  'Alucinação é a geração de informação incorreta ou inventada, apresentada com confiança pela IA.',
  1),
(v_course_id, v_l5_id,
  'Segundo a aula, o que a LGPD exige em relação ao uso de dados pessoais com ferramentas de IA?',
  '[{"id":"a","text_pt":"Que a empresa nunca mais use dados de clientes."},{"id":"b","text_pt":"Que o uso tenha finalidade clara e proteção adequada, e a empresa continua responsável mesmo se o processamento for automatizado."},{"id":"c","text_pt":"Que apenas empresas grandes precisam seguir a LGPD."},{"id":"d","text_pt":"Que a LGPD não se aplica a ferramentas de IA."}]'::jsonb,
  'b',
  'A LGPD exige finalidade clara e proteção adequada dos dados pessoais, e a responsabilidade da empresa continua mesmo com processamento automatizado.',
  2),
(v_course_id, v_l5_id,
  'Qual destes itens faz parte da checklist de uso responsável apresentada na aula?',
  '[{"id":"a","text_pt":"Conferir se fatos e citações gerados por IA foram verificados em uma fonte confiável."},{"id":"b","text_pt":"Garantir que o texto gerado por IA nunca seja revisado, para economizar tempo."},{"id":"c","text_pt":"Publicar qualquer estatística gerada pela IA sem verificação, se ela parecer plausível."},{"id":"d","text_pt":"Evitar verificar se dados pessoais sensíveis foram inseridos na ferramenta."}]'::jsonb,
  'a',
  'A checklist pede, entre outras coisas, que fatos e citações gerados por IA sejam conferidos em uma fonte confiável antes da publicação.',
  3),
(v_course_id, v_l6_id,
  'Qual é o objetivo principal do módulo 6 (projeto prático)?',
  '[{"id":"a","text_pt":"Apresentar conteúdo teórico totalmente novo sobre IA."},{"id":"b","text_pt":"Consolidar, em um projeto único, o que foi praticado nos módulos anteriores do curso."},{"id":"c","text_pt":"Substituir a necessidade de revisão humana ensinada no módulo 5."},{"id":"d","text_pt":"Ensinar a programar uma automação do zero."}]'::jsonb,
  'b',
  'O módulo 6 não traz conteúdo novo — ele consolida, em um projeto único, o que já foi praticado nos módulos anteriores.',
  1),
(v_course_id, v_l6_id,
  'No exemplo da consultora de RH apresentado na aula, por que ela decidiu não automatizar totalmente o processo de triagem de currículos?',
  '[{"id":"a","text_pt":"Porque a ferramenta de IA era paga demais."},{"id":"b","text_pt":"Porque o processo envolvia decisões sobre pessoas, e ela optou por manter uma pessoa responsável pela decisão final."},{"id":"c","text_pt":"Porque a automação não era tecnicamente possível."},{"id":"d","text_pt":"Porque currículos não podem ser lidos por IA."}]'::jsonb,
  'b',
  'Por envolver decisões sobre pessoas, ela manteve uma pessoa responsável pela decisão final, usando a IA só para gerar o resumo.',
  2),
(v_course_id, v_l6_id,
  'Qual é o produto final esperado da atividade do módulo 6?',
  '[{"id":"a","text_pt":"Um certificado automático gerado sem revisão."},{"id":"b","text_pt":"Um prompt estruturado, testado e revisado, junto com uma decisão sobre automação e um próximo passo concreto."},{"id":"c","text_pt":"Uma nova conta em uma rede social."},{"id":"d","text_pt":"Um relatório financeiro completo da empresa."}]'::jsonb,
  'b',
  'A atividade final pede um prompt estruturado, testado e revisado, mais uma decisão sobre automação e um próximo passo concreto.',
  3);

END $migration$;

-- ---------------------------------------------------------------------
-- 4 trilhas "em breve" do catálogo (sem módulo/aula — cards bloqueados,
-- nada de vídeo/certificado/link fictício, conforme a seção 5 do
-- briefing exige)
-- ---------------------------------------------------------------------

INSERT INTO academy_courses (slug, title_pt, title_en, subtitle_pt, subtitle_en, category, level, status, "order") VALUES
('marketing-digital', 'Marketing Digital', 'Digital Marketing',
  'Em breve: estratégias práticas de marketing digital para pequenos e médios negócios.',
  'Coming soon: practical digital marketing strategies for small and medium businesses.',
  'Marketing', 'beginner', 'coming_soon', 2),
('engenharia-de-prompts', 'Engenharia de Prompts', 'Prompt Engineering',
  'Em breve: um curso completo e aprofundado sobre como escrever prompts eficazes para diferentes ferramentas de IA.',
  'Coming soon: a full, in-depth course on writing effective prompts for different AI tools.',
  'Inteligência Artificial', 'intermediate', 'coming_soon', 3),
('seo-aeo-geo', 'SEO, AEO e GEO', 'SEO, AEO and GEO',
  'Em breve: como otimizar conteúdo para buscadores tradicionais, respostas de IA e mecanismos de busca generativos.',
  'Coming soon: how to optimize content for traditional search engines, AI answers and generative search engines.',
  'Marketing Digital', 'intermediate', 'coming_soon', 4),
('tecnicas-de-vendas', 'Técnicas de Vendas', 'Sales Techniques',
  'Em breve: técnicas práticas de vendas para negócios de todos os portes.',
  'Coming soon: practical sales techniques for businesses of all sizes.',
  'Vendas', 'beginner', 'coming_soon', 5);
