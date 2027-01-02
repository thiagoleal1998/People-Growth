export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ArticleSource = { label: string; url: string | null };

type ArticleRow = {
  id: string;
  title_pt: string;
  title_en: string | null;
  slug: string;
  content_pt: string;
  content_en: string | null;
  excerpt_pt: string | null;
  excerpt_en: string | null;
  cover_image: string | null;
  cover_image_caption: string | null;
  cover_image_credit: string | null;
  video_url: string | null;
  sources?: ArticleSource[] | null;
  ai_usage?: string[] | null;
  home_slot?: "principal" | "secundario_1" | "secundario_2" | "secundario_3" | null;
  is_special_feature: boolean;
  is_updating: boolean;
  summary_pt: string | null;
  summary_en: string | null;
  category_id: string | null;
  status: "draft" | "pending" | "scheduled" | "published";
  format: "noticia" | "analise" | "opiniao";
  published_at: string | null;
  scheduled_for: string | null;
  columnist_id: string | null;
  views: number;
  read_time: number | null;
  seo_title_pt: string | null;
  seo_title_en: string | null;
  seo_desc_pt: string | null;
  seo_desc_en: string | null;
  review_feedback: string | null;
  created_at: string;
  updated_at: string;
};

type CategoryRow = {
  id: string;
  name_pt: string;
  name_en: string | null;
  slug: string;
  color: string | null;
  icon: string | null;
  is_people_growth: boolean;
  is_ponto_de_replica: boolean;
  created_at: string;
};

type TagRow = {
  id: string;
  name_pt: string;
  name_en: string | null;
  slug: string;
  created_at: string;
};

type ArticleTagRow = { article_id: string; tag_id: string };

// Additional categories an article is also listed under, beyond its primary
// articles.category_id (which still decides the article's URL and main badge).
type ArticleCategoryRow = { article_id: string; category_id: string };

type ArticleCoauthorRow = { article_id: string; columnist_id: string };

type PortfolioCaseRow = {
  id: string;
  title_pt: string;
  title_en: string | null;
  slug: string;
  category: "marketing" | "growth" | "data" | "ai" | "consulting";
  challenge_pt: string | null;
  challenge_en: string | null;
  solution_pt: string | null;
  solution_en: string | null;
  tools: string[] | null;
  results_pt: string | null;
  results_en: string | null;
  cover_image: string | null;
  status: "active" | "draft";
  order: number;
  created_at: string;
  updated_at: string;
};

type ServiceRow = {
  id: string;
  title_pt: string;
  title_en: string | null;
  slug: string;
  description_pt: string;
  description_en: string | null;
  methodology_pt: string | null;
  methodology_en: string | null;
  benefits: string[] | null;
  results_pt: string | null;
  results_en: string | null;
  icon: string | null;
  order: number;
  status: "active" | "draft";
  created_at: string;
  updated_at: string;
};

type TestimonialRow = {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  text_pt: string;
  text_en: string | null;
  avatar_url: string | null;
  rating: number | null;
  status: "active" | "inactive";
  order: number;
  linkedin_url: string | null;
  created_at: string;
};

type LeadRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  service_interest: string | null;
  source: string | null;
  status: "new" | "contacted" | "proposal" | "closed";
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type NewsletterSubRow = {
  id: string;
  email: string;
  name: string | null;
  status: "active" | "unsubscribed";
  source: string | null;
  subscribed_at: string;
};

type CourseRow = {
  id: string;
  title_pt: string;
  title_en: string | null;
  slug: string;
  description_pt: string | null;
  description_en: string | null;
  category: string | null;
  status: "coming_soon" | "active" | "draft";
  cover_image: string | null;
  price: number | null;
  order: number;
  created_at: string;
  updated_at: string;
};

type ResourceRow = {
  id: string;
  title_pt: string;
  title_en: string | null;
  description_pt: string | null;
  description_en: string | null;
  type: "ebook" | "template" | "guide" | "checklist" | "prompt" | "tool";
  file_url: string | null;
  cover_image: string | null;
  download_count: number;
  lead_required: boolean;
  status: "active" | "draft";
  created_at: string;
  updated_at: string;
};

type MediaItemRow = {
  id: string;
  title: string;
  url: string | null;
  date: string | null;
  type: "interview" | "event" | "podcast" | "article";
  thumbnail: string | null;
  outlet: string | null;
  order: number;
  created_at: string;
};

type SiteConfigRow = { key: string; value: string | null; updated_at: string };

type ErrorReportRow = {
  id: string;
  page_url: string;
  description: string;
  email: string | null;
  status: "new" | "reviewing" | "resolved";
  created_at: string;
};

type FestinaToolsPdfEventRow = {
  id: string;
  tool_slug: string;
  locale: "pt" | "en";
  created_at: string;
};

type AiLabPromptRow = {
  id: string;
  slug: string;
  category: string;
  title_pt: string;
  title_en: string | null;
  body_pt: string;
  body_en: string | null;
  use_case_pt: string | null;
  use_case_en: string | null;
  tags: string[];
  compatible_tool: string | null;
  status: "active" | "draft";
  order: number;
  created_at: string;
  updated_at: string;
};

type AiLabToolEventRow = {
  id: string;
  tool_slug: string;
  event_type: "completed" | "prompt_copied" | "exported" | "lead_submitted";
  locale: "pt" | "en";
  created_at: string;
};

type AcademyCourseRow = {
  id: string;
  slug: string;
  title_pt: string;
  title_en: string | null;
  subtitle_pt: string | null;
  subtitle_en: string | null;
  description_pt: string | null;
  description_en: string | null;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  objectives_pt: string | null;
  objectives_en: string | null;
  audience_pt: string | null;
  audience_en: string | null;
  prerequisites_pt: string | null;
  prerequisites_en: string | null;
  estimated_hours: number | null;
  author_pt: string | null;
  author_en: string | null;
  reviewed_at: string | null;
  cover_image: string | null;
  status: "draft" | "coming_soon" | "active";
  order: number;
  instructor_columnist_id: string | null;
  certificate_min_quiz_score: number;
  ai_usage: string[] | null;
  created_at: string;
  updated_at: string;
};

type AcademyModuleRow = {
  id: string;
  course_id: string;
  title_pt: string;
  title_en: string | null;
  objectives_pt: string | null;
  objectives_en: string | null;
  order: number;
  created_at: string;
  updated_at: string;
};

export type AcademyMaterial = { label_pt: string; label_en: string | null; url: string };

type AcademyLessonRow = {
  id: string;
  module_id: string;
  slug: string;
  title_pt: string;
  title_en: string | null;
  content_pt: string | null;
  content_en: string | null;
  video_url: string | null;
  video_poster_url: string | null;
  video_vtt_url: string | null;
  video_duration_seconds: number | null;
  transcript_pt: string | null;
  transcript_en: string | null;
  materials: AcademyMaterial[];
  production_notes: string | null;
  status: "draft" | "published";
  order: number;
  created_at: string;
  updated_at: string;
};

export type AcademyQuizOption = { id: string; text_pt: string; text_en: string | null };

type AcademyQuizQuestionRow = {
  id: string;
  course_id: string;
  lesson_id: string | null;
  question_pt: string;
  question_en: string | null;
  options: AcademyQuizOption[];
  correct_option_id: string;
  explanation_pt: string | null;
  explanation_en: string | null;
  order: number;
  created_at: string;
  updated_at: string;
};

type AcademyEventRow = {
  id: string;
  course_slug: string;
  event_type: "course_view" | "course_start" | "lesson_complete" | "quiz_complete" | "course_complete" | "business_lead_submit" | "related_tool_click";
  locale: "pt" | "en";
  created_at: string;
};

type AcademyEnrollmentRow = {
  id: string;
  email: string;
  name: string;
  course_id: string;
  completed_lessons: string[];
  quiz_scores: Record<string, number>;
  last_lesson_slug: string | null;
  certificate_issued_at: string | null;
  created_at: string;
  updated_at: string;
};

type AcademyCertificateTemplateRow = {
  id: string;
  kind: "free" | "paid";
  title_pt: string;
  title_en: string | null;
  body_pt: string;
  body_en: string | null;
  accent_color: string;
  ccao_label_pt: string | null;
  ccao_label_en: string | null;
  created_at: string;
  updated_at: string;
};

type SeoIntelligenceRunRow = {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: "running" | "completed" | "failed";
  trigger_type: "manual" | "scheduled";
  pages_checked: number;
  issues_found: number;
  error_message: string | null;
};

type SeoIntelligenceIssueRow = {
  id: string;
  run_id: string;
  page_url: string;
  issue_type:
    | "broken_link"
    | "missing_canonical"
    | "missing_hreflang"
    | "missing_structured_data"
    | "invalid_json_ld"
    | "low_contrast"
    | "missing_h1"
    | "multiple_h1"
    | "heading_level_skip"
    | "search_console_decline"
    | "poor_performance_score"
    | "poor_lcp"
    | "poor_cls"
    | "poor_inp";
  severity: "high" | "medium" | "low";
  description: string;
  created_at: string;
};

type UserProfileRow = {
  id: string;
  email: string;
  role: "admin" | "columnist" | "equipe";
  columnist_id: string | null;
  last_seen_at: string | null;
  display_id: number;
  created_at: string;
};

type ActivityLogRow = {
  id: string;
  user_id: string | null;
  user_email: string;
  action: string;
  entity_type: string;
  entity_label: string | null;
  details: { field: string; before: string; after: string }[] | null;
  created_at: string;
};

type PasswordResetRequestRow = {
  id: string;
  email: string;
  status: "pending" | "resolved";
  created_at: string;
  resolved_at: string | null;
};

type InternalTicketRow = {
  id: string;
  ticket_number: number;
  created_by: string | null;
  created_by_name: string;
  created_by_role: "admin" | "columnist" | "equipe";
  type: "bug" | "suggestion";
  title: string;
  description: string;
  status: "open" | "in_progress" | "resolved";
  admin_response: string | null;
  assigned_to: string | null;
  assigned_to_name: string | null;
  page_path: string | null;
  created_at: string;
  updated_at: string;
};

type TicketEventRow = {
  id: string;
  ticket_id: string;
  event_type: "assigned" | "status_changed" | "notified";
  actor_name: string;
  detail: string;
  created_at: string;
};

type TicketCommentRow = {
  id: string;
  ticket_id: string;
  author_id: string | null;
  author_name: string;
  body: string;
  created_at: string;
};

type NotificationRow = {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  created_at: string;
};

type NotificationTemplateRow = {
  key: string;
  title_template: string;
  body_template: string | null;
  description: string | null;
  updated_at: string;
};

type PushSubscriptionRow = {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  user_agent: string | null;
  created_at: string;
};

type CommentRow = {
  id: string;
  article_id: string;
  parent_id: string | null;
  name: string;
  email: string;
  body: string;
  likes: number;
  reports: number;
  status: "pending" | "approved" | "rejected";
  rejection_reason: string | null;
  created_at: string;
};

type InstitutionalPageRow = {
  slug: string;
  title_pt: string;
  title_en: string | null;
  body_pt: string;
  body_en: string | null;
  updated_at: string;
};

type ColumnistRow = {
  id: string;
  name: string;
  slug: string;
  gender: "masculino" | "feminino" | "nao_binario" | "genero_fluido" | "agenero" | "prefiro_nao_dizer";
  role_pt: string | null;
  role_en: string | null;
  tagline_pt: string | null;
  tagline_en: string | null;
  bio_pt: string | null;
  bio_en: string | null;
  milestones_pt: string | null;
  milestones_en: string | null;
  photo_url: string | null;
  signature_url: string | null;
  email: string | null;
  linkedin_url: string | null;
  instagram_url: string | null;
  whatsapp_url: string | null;
  website_url: string | null;
  video_url: string | null;
  whatsapp_share_message_pt: string | null;
  whatsapp_share_message_en: string | null;
  status: "active" | "inactive";
  order: number;
  is_founder: boolean;
  org_chart_role: string | null;
  org_chart_manager_id: string | null;
  terms_accepted_at: string | null;
  terms_declined_at: string | null;
  created_at: string;
  updated_at: string;
};

type PageViewRow = {
  id: string;
  path: string;
  page_type: "page" | "article";
  article_id: string | null;
  visitor_id: string;
  locale: string | null;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  scroll_depth: number | null;
  visitor_country: string | null;
  visitor_region: string | null;
  visitor_city: string | null;
  created_at: string;
};

type AdSlotRow = {
  key: string;
  label: string;
  updated_at: string;
};

type AdRow = {
  id: string;
  slot_key: string;
  title: string;
  image_url: string | null;
  image_url_mobile: string | null;
  link_url: string | null;
  alt_text: string | null;
  target_mode: "all" | "specific";
  active: boolean;
  created_at: string;
  updated_at: string;
};

type AdTargetRow = {
  ad_id: string;
  article_id: string;
};

type AdEventRow = {
  id: string;
  ad_slot_key: string;
  ad_id: string | null;
  event_type: "impression" | "click";
  path: string | null;
  visitor_id: string | null;
  created_at: string;
};

type PromoRow = {
  id: string;
  source: "manual" | "mercado_livre" | "ebay";
  external_id: string | null;
  product_name: string;
  image_url: string | null;
  old_price: number | null;
  new_price: number;
  pix_price: number | null;
  payment_terms: string | null;
  coupon_code: string | null;
  sizes_available: string | null;
  product_link: string;
  affiliate_link: string | null;
  intro_emoji: string | null;
  intro_text: string | null;
  currency: string;
  sent_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type PromoSearchRuleRow = {
  id: string;
  query: string;
  min_discount_pct: number;
  marketplace: "mercado_livre" | "ebay";
  active: boolean;
  created_at: string;
};

type LeadershipAssessmentRow = {
  id: string;
  lead_id: string | null;
  evaluated_name: string;
  evaluated_role: string | null;
  evaluator_name: string | null;
  competencies: Json;
  strengths: string | null;
  development_needs: string | null;
  development_plan: string | null;
  next_actions: string | null;
  milestones: Json;
  performance_score: number;
  behavior_score: number;
  quadrant_label: string;
  created_at: string;
};

type ContentCalendarItemRow = {
  id: string;
  type: "social_post" | "article_topic";
  title: string;
  notes: string | null;
  platform: "instagram" | "linkedin" | "whatsapp" | "tiktok" | "youtube" | "x" | "live" | "other" | null;
  responsible: string | null;
  scheduled_date: string;
  status: "planned" | "in_progress" | "done" | "published";
  published_channels: string[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type RoleProfileRow = {
  id: string;
  columnist_id: string | null;
  // Which sub-menu tab this role is filed under — see src/lib/role-levels.ts.
  level: "c_level" | "diretoria" | "heads" | "gerentes" | "coordenadores" | "supervisores" | "analistas" | "assistentes";
  acronym: string | null;
  title_pt: string | null;
  title_en: string | null;
  function_summary: string | null;
  general_responsibilities: string | null;
  primary_responsibilities: string | null;
  secondary_responsibilities: string | null;
  tertiary_responsibilities: string | null;
  order: number;
  created_at: string;
  updated_at: string;
};

// Plano de carreira — founders-only, one row per columnist. See
// 096_career_plans.sql.
type CareerPlanRow = {
  id: string;
  columnist_id: string;
  current_summary: string | null;
  goals: string | null;
  next_review_at: string | null;
  created_at: string;
  updated_at: string;
};

// "Feiras e Eventos" — see 098_events.sql.
type EventRow = {
  id: string;
  name: string;
  state: "RJ" | "SP" | "MG";
  city: string | null;
  venue: string | null;
  date_start: string | null;
  date_end: string | null;
  cover_image: string | null;
  interest_description: string | null;
  decision: "sim" | "nao" | "a_decidir";
  attendees: string | null;
  ticket_url: string | null;
  base_price: number | null;
  price_notes: string | null;
  travel_cost: number | null;
  travel_notes: string | null;
  food_cost: number | null;
  other_cost: number | null;
  other_cost_notes: string | null;
  source_urls: string | null;
  notes: string | null;
  order: number;
  created_at: string;
  updated_at: string;
};

// Kanban de tarefas (admin + equipe) — see 100_tasks.sql.
type TaskColumnRow = {
  id: string;
  label: string;
  order: number;
  created_at: string;
};

type TaskRow = {
  id: string;
  column_id: string;
  title: string;
  description: string | null;
  priority: "baixa" | "media" | "alta";
  due_date: string | null;
  created_by: string;
  order: number;
  task_number: number;
  created_at: string;
  updated_at: string;
};

type TaskAssigneeRow = {
  task_id: string;
  user_profile_id: string;
  seen_at: string | null;
  created_at: string;
};

type TaskChecklistItemRow = {
  id: string;
  task_id: string;
  label: string;
  done: boolean;
  order: number;
  created_at: string;
};

type TaskCommentRow = {
  id: string;
  task_id: string;
  author_id: string | null;
  author_name: string;
  body: string;
  created_at: string;
};

type TaskAttachmentRow = {
  id: string;
  task_id: string;
  url: string;
  name: string;
  content_type: string | null;
  uploaded_by: string | null;
  created_at: string;
};

type InstitutionalPostRow = {
  id: string;
  title_pt: string;
  title_en: string | null;
  slug: string;
  excerpt_pt: string | null;
  excerpt_en: string | null;
  body_pt: string;
  body_en: string | null;
  cover_image: string | null;
  cover_image_caption: string | null;
  cover_image_credit: string | null;
  status: "draft" | "published";
  published_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type InstitutionalPostAuthorRow = {
  post_id: string;
  columnist_id: string;
};

type ColumnistInstagramPostRow = {
  id: string;
  columnist_id: string;
  post_url: string;
  order: number;
  created_at: string;
};

type ColumnistProjectRow = {
  id: string;
  columnist_id: string;
  title: string;
  description: string | null;
  link_url: string | null;
  site_url: string | null;
  cover_image: string | null;
  is_public: boolean;
  is_featured: boolean;
  order: number;
  created_at: string;
  updated_at: string;
};

type AnnouncementRow = {
  id: string;
  title: string;
  body: string;
  audience: "all" | "c_level" | "equipe" | "colunista";
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type DocumentTask = {
  section: "topicos" | "pauta";
  number: number;
  title: string;
  responsavel: string | null;
  anotacoes: string | null;
  prazo: string | null;
  acoes: string[];
  status: string | null;
};

type InternalDocumentRow = {
  id: string;
  category: "ata" | "estrategia";
  title: string;
  content: string;
  tasks: DocumentTask[] | null;
  document_date: string | null;
  created_at: string;
  updated_at: string;
};

type InstructionItemRow = {
  id: string;
  kind: "faq" | "step";
  title: string;
  body: string;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type AnnouncementReadRow = {
  announcement_id: string;
  user_id: string;
  read_at: string;
};

type InstructionItemReadRow = {
  instruction_item_id: string;
  user_id: string;
  read_at: string;
};

type MessageRow = {
  id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  context_type: string | null;
  context_id: string | null;
  context_title: string | null;
  audio_url: string | null;
  read_at: string | null;
  created_at: string;
};

type SocialAccountRow = {
  id: string;
  platform: "instagram" | "youtube" | "tiktok" | "x" | "linkedin" | "whatsapp";
  handle: string;
  display_name: string | null;
  external_id: string | null;
  profile_url: string | null;
  is_active: boolean;
  last_fetch_attempted_at: string | null;
  last_fetch_error: string | null;
  created_at: string;
  updated_at: string;
};

type SocialFollowerSnapshotRow = {
  id: string;
  account_id: string;
  follower_count: number;
  source: "api" | "scrape" | "manual";
  fetched_at: string;
  created_by: string | null;
  created_at: string;
};

type FinanceClientRow = {
  id: string;
  name: string;
  status: "active" | "paused" | "completed";
  contract_value: number | null;
  start_date: string | null;
  end_date: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type FinanceEntryRow = {
  id: string;
  type: "income" | "expense";
  amount: number;
  description: string;
  category: string | null;
  client_id: string | null;
  recurrence: "one_time" | "monthly";
  entry_date: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type FinanceProjectionRow = {
  id: string;
  revenue: number;
  expense: number;
  company_pct: number;
  partners_pct: number;
  payroll_tax_pct: number;
  salaries: Record<string, number>;
  partner_shares: Record<string, number>;
  // Second, simpler tab: a standalone Lucro - Gastos = Margem split between
  // empresa, sócios and equipe, independent of the detailed payroll table above.
  quick_profit: number;
  quick_costs: number;
  quick_company_pct: number;
  quick_partners_pct: number;
  quick_team_pct: number;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

type FinancePayoutParamsRow = {
  id: string;
  per_article_rate: number;
  weekly_rank_bonuses: number[];
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

type GoalRow = {
  id: string;
  title: string;
  metric: "page_views" | "unique_visitors" | "leads" | "newsletter_subs" | "social_followers";
  social_account_id: string | null;
  target_value: number;
  starts_at: string;
  target_date: string;
  notes: string | null;
  status: "active" | "achieved" | "archived";
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      articles: { Row: ArticleRow; Insert: Omit<ArticleRow, "id" | "created_at" | "updated_at" | "views">; Update: Partial<Omit<ArticleRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      categories: { Row: CategoryRow; Insert: Omit<CategoryRow, "id" | "created_at">; Update: Partial<Omit<CategoryRow, "id" | "created_at">>; Relationships: [] };
      tags: { Row: TagRow; Insert: Omit<TagRow, "id" | "created_at">; Update: Partial<Omit<TagRow, "id" | "created_at">>; Relationships: [] };
      article_tags: { Row: ArticleTagRow; Insert: ArticleTagRow; Update: Partial<ArticleTagRow>; Relationships: [] };
      article_categories: { Row: ArticleCategoryRow; Insert: ArticleCategoryRow; Update: Partial<ArticleCategoryRow>; Relationships: [] };
      article_coauthors: { Row: ArticleCoauthorRow; Insert: ArticleCoauthorRow; Update: Partial<ArticleCoauthorRow>; Relationships: [] };
      portfolio_cases: { Row: PortfolioCaseRow; Insert: Omit<PortfolioCaseRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<PortfolioCaseRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      services: { Row: ServiceRow; Insert: Omit<ServiceRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<ServiceRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      testimonials: { Row: TestimonialRow; Insert: Omit<TestimonialRow, "id" | "created_at">; Update: Partial<Omit<TestimonialRow, "id" | "created_at">>; Relationships: [] };
      leads: { Row: LeadRow; Insert: Omit<LeadRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<LeadRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      newsletter_subs: { Row: NewsletterSubRow; Insert: Omit<NewsletterSubRow, "id" | "subscribed_at">; Update: Partial<Omit<NewsletterSubRow, "id" | "subscribed_at">>; Relationships: [] };
      courses: { Row: CourseRow; Insert: Omit<CourseRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<CourseRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      resources: { Row: ResourceRow; Insert: Omit<ResourceRow, "id" | "created_at" | "updated_at" | "download_count">; Update: Partial<Omit<ResourceRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      media_items: { Row: MediaItemRow; Insert: Omit<MediaItemRow, "id" | "created_at">; Update: Partial<Omit<MediaItemRow, "id" | "created_at">>; Relationships: [] };
      site_config: { Row: SiteConfigRow; Insert: Omit<SiteConfigRow, "updated_at">; Update: Partial<Omit<SiteConfigRow, "updated_at">>; Relationships: [] };
      columnists: { Row: ColumnistRow; Insert: Omit<ColumnistRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<ColumnistRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      error_reports: { Row: ErrorReportRow; Insert: Omit<ErrorReportRow, "id" | "created_at">; Update: Partial<Omit<ErrorReportRow, "id" | "created_at">>; Relationships: [] };
      festina_tools_pdf_events: { Row: FestinaToolsPdfEventRow; Insert: Omit<FestinaToolsPdfEventRow, "id" | "created_at">; Update: Partial<Omit<FestinaToolsPdfEventRow, "id" | "created_at">>; Relationships: [] };
      ai_lab_prompts: { Row: AiLabPromptRow; Insert: Omit<AiLabPromptRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<AiLabPromptRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      ai_lab_tool_events: { Row: AiLabToolEventRow; Insert: Omit<AiLabToolEventRow, "id" | "created_at">; Update: Partial<Omit<AiLabToolEventRow, "id" | "created_at">>; Relationships: [] };
      academy_courses: { Row: AcademyCourseRow; Insert: Omit<AcademyCourseRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<AcademyCourseRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      academy_modules: { Row: AcademyModuleRow; Insert: Omit<AcademyModuleRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<AcademyModuleRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      academy_lessons: { Row: AcademyLessonRow; Insert: Omit<AcademyLessonRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<AcademyLessonRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      academy_quiz_questions: { Row: AcademyQuizQuestionRow; Insert: Omit<AcademyQuizQuestionRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<AcademyQuizQuestionRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      academy_events: { Row: AcademyEventRow; Insert: Omit<AcademyEventRow, "id" | "created_at">; Update: Partial<Omit<AcademyEventRow, "id" | "created_at">>; Relationships: [] };
      academy_enrollments: { Row: AcademyEnrollmentRow; Insert: Omit<AcademyEnrollmentRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<AcademyEnrollmentRow, "id" | "created_at">>; Relationships: [] };
      academy_certificate_templates: { Row: AcademyCertificateTemplateRow; Insert: Omit<AcademyCertificateTemplateRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<AcademyCertificateTemplateRow, "id" | "created_at">>; Relationships: [] };
      seo_intelligence_runs: { Row: SeoIntelligenceRunRow; Insert: Partial<Omit<SeoIntelligenceRunRow, "id" | "started_at">>; Update: Partial<Omit<SeoIntelligenceRunRow, "id" | "started_at">>; Relationships: [] };
      seo_intelligence_issues: { Row: SeoIntelligenceIssueRow; Insert: Omit<SeoIntelligenceIssueRow, "id" | "created_at">; Update: Partial<Omit<SeoIntelligenceIssueRow, "id" | "created_at">>; Relationships: [] };
      user_profiles: { Row: UserProfileRow; Insert: Omit<UserProfileRow, "created_at" | "display_id">; Update: Partial<Omit<UserProfileRow, "id" | "created_at" | "display_id">>; Relationships: [] };
      internal_tickets: { Row: InternalTicketRow; Insert: Omit<InternalTicketRow, "id" | "ticket_number" | "created_at" | "updated_at" | "status" | "admin_response" | "assigned_to" | "assigned_to_name">; Update: Partial<Omit<InternalTicketRow, "id" | "ticket_number" | "created_at">>; Relationships: [] };
      ticket_events: { Row: TicketEventRow; Insert: Omit<TicketEventRow, "id" | "created_at">; Update: Partial<Omit<TicketEventRow, "id" | "created_at">>; Relationships: [] };
      ticket_comments: { Row: TicketCommentRow; Insert: Omit<TicketCommentRow, "id" | "created_at">; Update: Partial<Omit<TicketCommentRow, "id" | "created_at">>; Relationships: [] };
      notifications: { Row: NotificationRow; Insert: Omit<NotificationRow, "id" | "created_at" | "read">; Update: Partial<Omit<NotificationRow, "id" | "created_at">>; Relationships: [] };
      notification_templates: { Row: NotificationTemplateRow; Insert: Omit<NotificationTemplateRow, "updated_at">; Update: Partial<Omit<NotificationTemplateRow, "key" | "updated_at">>; Relationships: [] };
      push_subscriptions: { Row: PushSubscriptionRow; Insert: Omit<PushSubscriptionRow, "id" | "created_at">; Update: Partial<Omit<PushSubscriptionRow, "id" | "created_at">>; Relationships: [] };
      password_reset_requests: { Row: PasswordResetRequestRow; Insert: Omit<PasswordResetRequestRow, "id" | "created_at" | "status" | "resolved_at">; Update: Partial<Omit<PasswordResetRequestRow, "id" | "created_at">>; Relationships: [] };
      activity_log: { Row: ActivityLogRow; Insert: Omit<ActivityLogRow, "id" | "created_at">; Update: Partial<Omit<ActivityLogRow, "id" | "created_at">>; Relationships: [] };
      comments: { Row: CommentRow; Insert: Omit<CommentRow, "id" | "created_at" | "likes" | "reports" | "rejection_reason">; Update: Partial<Omit<CommentRow, "id" | "created_at">>; Relationships: [] };
      institutional_pages: { Row: InstitutionalPageRow; Insert: Omit<InstitutionalPageRow, "updated_at">; Update: Partial<Omit<InstitutionalPageRow, "slug" | "updated_at">>; Relationships: [] };
      page_views: { Row: PageViewRow; Insert: Omit<PageViewRow, "id" | "created_at">; Update: Partial<Omit<PageViewRow, "id" | "created_at">>; Relationships: [] };
      ad_slots: { Row: AdSlotRow; Insert: Omit<AdSlotRow, "updated_at">; Update: Partial<Omit<AdSlotRow, "key" | "updated_at">>; Relationships: [] };
      ads: { Row: AdRow; Insert: Omit<AdRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<AdRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      ad_targets: { Row: AdTargetRow; Insert: AdTargetRow; Update: Partial<AdTargetRow>; Relationships: [] };
      ad_events: { Row: AdEventRow; Insert: Omit<AdEventRow, "id" | "created_at">; Update: Partial<Omit<AdEventRow, "id" | "created_at">>; Relationships: [] };
      promos: { Row: PromoRow; Insert: Omit<PromoRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<PromoRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      promo_search_rules: { Row: PromoSearchRuleRow; Insert: Omit<PromoSearchRuleRow, "id" | "created_at">; Update: Partial<Omit<PromoSearchRuleRow, "id" | "created_at">>; Relationships: [] };
      leadership_assessments: { Row: LeadershipAssessmentRow; Insert: Omit<LeadershipAssessmentRow, "id" | "created_at">; Update: Partial<Omit<LeadershipAssessmentRow, "id" | "created_at">>; Relationships: [] };
      content_calendar_items: { Row: ContentCalendarItemRow; Insert: Omit<ContentCalendarItemRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<ContentCalendarItemRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      role_profiles: { Row: RoleProfileRow; Insert: Omit<RoleProfileRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<RoleProfileRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      institutional_posts: { Row: InstitutionalPostRow; Insert: Omit<InstitutionalPostRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<InstitutionalPostRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      institutional_post_authors: { Row: InstitutionalPostAuthorRow; Insert: InstitutionalPostAuthorRow; Update: Partial<InstitutionalPostAuthorRow>; Relationships: [] };
      announcements: { Row: AnnouncementRow; Insert: Omit<AnnouncementRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<AnnouncementRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      documents: { Row: InternalDocumentRow; Insert: Omit<InternalDocumentRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<InternalDocumentRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      announcement_reads: { Row: AnnouncementReadRow; Insert: Omit<AnnouncementReadRow, "read_at">; Update: Partial<AnnouncementReadRow>; Relationships: [] };
      instruction_items: { Row: InstructionItemRow; Insert: Omit<InstructionItemRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<InstructionItemRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      instruction_item_reads: { Row: InstructionItemReadRow; Insert: Omit<InstructionItemReadRow, "read_at">; Update: Partial<InstructionItemReadRow>; Relationships: [] };
      messages: { Row: MessageRow; Insert: Omit<MessageRow, "id" | "created_at" | "read_at">; Update: Partial<Pick<MessageRow, "read_at">>; Relationships: [] };
      social_accounts: { Row: SocialAccountRow; Insert: Omit<SocialAccountRow, "id" | "created_at" | "updated_at" | "last_fetch_attempted_at" | "last_fetch_error">; Update: Partial<Omit<SocialAccountRow, "id" | "created_at">>; Relationships: [] };
      social_follower_snapshots: { Row: SocialFollowerSnapshotRow; Insert: Omit<SocialFollowerSnapshotRow, "id" | "created_at">; Update: Partial<Omit<SocialFollowerSnapshotRow, "id" | "created_at">>; Relationships: [] };
      goals: { Row: GoalRow; Insert: Omit<GoalRow, "id" | "created_at" | "updated_at" | "status">; Update: Partial<Omit<GoalRow, "id" | "created_at">>; Relationships: [] };
      finance_clients: { Row: FinanceClientRow; Insert: Omit<FinanceClientRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<FinanceClientRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      finance_entries: { Row: FinanceEntryRow; Insert: Omit<FinanceEntryRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<FinanceEntryRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      finance_projections: { Row: FinanceProjectionRow; Insert: Partial<Omit<FinanceProjectionRow, "created_at" | "updated_at">>; Update: Partial<Omit<FinanceProjectionRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      finance_payout_params: { Row: FinancePayoutParamsRow; Insert: Partial<Omit<FinancePayoutParamsRow, "created_at" | "updated_at">>; Update: Partial<Omit<FinancePayoutParamsRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      career_plans: { Row: CareerPlanRow; Insert: Omit<CareerPlanRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<CareerPlanRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      events: { Row: EventRow; Insert: Omit<EventRow, "id" | "created_at" | "updated_at">; Update: Partial<Omit<EventRow, "id" | "created_at" | "updated_at">>; Relationships: [] };
      task_columns: { Row: TaskColumnRow; Insert: Omit<TaskColumnRow, "id" | "created_at">; Update: Partial<Omit<TaskColumnRow, "id" | "created_at">>; Relationships: [] };
      tasks: { Row: TaskRow; Insert: Omit<TaskRow, "id" | "task_number" | "created_at" | "updated_at">; Update: Partial<Omit<TaskRow, "id" | "task_number" | "created_at" | "updated_at">>; Relationships: [] };
      task_assignees: { Row: TaskAssigneeRow; Insert: Omit<TaskAssigneeRow, "created_at">; Update: Partial<TaskAssigneeRow>; Relationships: [] };
      task_checklist_items: { Row: TaskChecklistItemRow; Insert: Omit<TaskChecklistItemRow, "id" | "created_at">; Update: Partial<Omit<TaskChecklistItemRow, "id" | "created_at">>; Relationships: [] };
      task_comments: { Row: TaskCommentRow; Insert: Omit<TaskCommentRow, "id" | "created_at">; Update: Partial<Omit<TaskCommentRow, "id" | "created_at">>; Relationships: [] };
      task_attachments: { Row: TaskAttachmentRow; Insert: Omit<TaskAttachmentRow, "id" | "created_at">; Update: Partial<Omit<TaskAttachmentRow, "id" | "created_at">>; Relationships: [] };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};

export type Article = ArticleRow;
export type Category = CategoryRow;
export type Tag = TagRow;
export type ArticleCategory = ArticleCategoryRow;
export type ArticleCoauthor = ArticleCoauthorRow;
export type PortfolioCase = PortfolioCaseRow;
export type Service = ServiceRow;
export type Testimonial = TestimonialRow;
export type Lead = LeadRow;
export type NewsletterSub = NewsletterSubRow;
export type Course = CourseRow;
export type Resource = ResourceRow;
export type MediaItem = MediaItemRow;
export type Columnist = ColumnistRow;
export type RoleProfile = RoleProfileRow;
export type CareerPlan = CareerPlanRow;
export type Event = EventRow;
export type TaskColumn = TaskColumnRow;
export type Task = TaskRow;
export type TaskAssignee = TaskAssigneeRow;
export type TaskChecklistItem = TaskChecklistItemRow;
export type TaskComment = TaskCommentRow;
export type TaskAttachment = TaskAttachmentRow;
export type InstitutionalPost = InstitutionalPostRow;
export type InstitutionalPostAuthor = InstitutionalPostAuthorRow;
export type ErrorReport = ErrorReportRow;
export type AiLabPrompt = AiLabPromptRow;
export type AiLabToolEvent = AiLabToolEventRow;
export type AcademyCourse = AcademyCourseRow;
export type AcademyModule = AcademyModuleRow;
export type AcademyLesson = AcademyLessonRow;
export type AcademyQuizQuestion = AcademyQuizQuestionRow;
export type AcademyEvent = AcademyEventRow;
export type AcademyEnrollment = AcademyEnrollmentRow;
export type AcademyCertificateTemplate = AcademyCertificateTemplateRow;
export type UserProfile = UserProfileRow;
export type InternalTicket = InternalTicketRow;
export type TicketEvent = TicketEventRow;
export type TicketComment = TicketCommentRow;
export type Notification = NotificationRow;
export type NotificationTemplate = NotificationTemplateRow;
export type PushSubscription = PushSubscriptionRow;
export type PasswordResetRequest = PasswordResetRequestRow;
export type ActivityLog = ActivityLogRow;
export type Comment = CommentRow;
export type PageView = PageViewRow;
export type AdSlot = AdSlotRow;
export type Ad = AdRow;
export type AdTarget = AdTargetRow;
export type Promo = PromoRow;
export type PromoSearchRule = PromoSearchRuleRow;
export type LeadershipAssessment = LeadershipAssessmentRow;
export type AdEvent = AdEventRow;
export type InstitutionalPage = InstitutionalPageRow;
export type ContentCalendarItem = ContentCalendarItemRow;
export type ColumnistProject = ColumnistProjectRow;
export type ColumnistInstagramPost = ColumnistInstagramPostRow;
export type Announcement = AnnouncementRow;
export type InternalDocument = InternalDocumentRow;
export type { DocumentTask };
export type AnnouncementRead = AnnouncementReadRow;
export type InstructionItem = InstructionItemRow;
export type InstructionItemRead = InstructionItemReadRow;
export type Message = MessageRow;
export type SocialAccount = SocialAccountRow;
export type SocialFollowerSnapshot = SocialFollowerSnapshotRow;
export type Goal = GoalRow;
export type FinanceClient = FinanceClientRow;
export type FinanceEntry = FinanceEntryRow;
export type FinanceProjection = FinanceProjectionRow;
export type FinancePayoutParams = FinancePayoutParamsRow;
