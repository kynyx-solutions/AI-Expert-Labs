-- AIxperts Labs database (Supabase Postgres).
-- Safe to run more than once: `npm run db:setup`, or paste into Supabase → SQL Editor → Run.
-- Row Level Security is on for every table with no policies, so Supabase's public API
-- (anon key) can read nothing. Only the server, connecting with DATABASE_URL, can.

create extension if not exists pgcrypto;

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

/* ── Learners & clients ──────────────────────────────────── */

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'person' check (kind in ('person', 'company')),
  name text not null,
  email text,
  phone text not null default '',
  company text not null default '',
  city text not null default '',
  tags text[] not null default '{}',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists contacts_email_key on contacts (lower(email)) where email is not null and email <> '';
create index if not exists contacts_created_idx on contacts (created_at desc);

/* ── Leads: every website form, plus leads added by hand ─── */

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  form_type text not null check (form_type in ('contact', 'consultation', 'free-consultation', 'enrollment', 'newsletter', 'manual')),
  name text not null,
  email text not null default '',
  phone text not null default '',
  company text not null default '',
  subject text not null default '',
  message text not null default '',
  source text not null default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'proposal', 'won', 'lost', 'spam')),
  next_action text not null default '',
  follow_up_on date,
  value numeric(12, 2),
  notes text not null default '',
  email_sent boolean not null default false,
  contact_id uuid references contacts (id) on delete set null,
  ip text not null default '',
  user_agent text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists submissions_created_idx on submissions (created_at desc);
create index if not exists submissions_status_idx on submissions (status);
create index if not exists submissions_follow_up_idx on submissions (follow_up_on) where follow_up_on is not null;
create index if not exists submissions_contact_idx on submissions (contact_id);

/* ── Enrollments and custom course requests ──────────────── */

create table if not exists enrollments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id text not null unique,
  request_type text not null default 'program' check (request_type in ('program', 'custom')),
  program text not null,
  program_slug text not null default '',
  custom_topic text not null default '',
  custom_details text not null default '',
  batch_type text not null check (batch_type in ('Regular', 'Weekend')),
  name text not null,
  guardian_name text not null,
  phone text not null,
  email text not null,
  profile text not null,
  organization text not null default '',
  gstin text not null default '',
  photo_data bytea,
  photo_type text,
  status text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'cancelled')),
  notes text not null default '',
  email_sent boolean not null default false,
  contact_id uuid references contacts (id) on delete set null,
  ip text not null default '',
  user_agent text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enrollments_created_idx on enrollments (created_at desc);
create index if not exists enrollments_status_idx on enrollments (status);
create index if not exists enrollments_contact_idx on enrollments (contact_id);

/* ── Certificates ────────────────────────────────────────── */

create table if not exists certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_id text not null unique check (certificate_id ~ '^[A-Z]{2,6}/[0-9]{4}/[0-9]{3,}$'),
  serial_no text not null,
  name text not null,
  guardian_name text not null,
  email text not null,
  program text not null,
  hours numeric(7, 1),
  grade text not null default '',
  conduct text not null default 'Good' check (conduct in ('Excellent', 'Very Good', 'Good', 'Satisfactory')),
  centre text not null default 'bodhgaya',
  photo_data bytea,
  photo_type text,
  enrollment_id text not null default '',
  contact_id uuid references contacts (id) on delete set null,
  from_date date,
  to_date date,
  issued_at timestamptz not null default now(),
  revoked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists certificates_issued_idx on certificates (issued_at desc);

/* ── Batches & payments ──────────────────────────────────── */

create table if not exists batches (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  program text not null,
  program_slug text not null default '',
  batch_type text not null default 'Regular' check (batch_type in ('Regular', 'Weekend')),
  start_date date,
  end_date date,
  schedule text not null default '',
  mode text not null default 'Offline' check (mode in ('Offline', 'Online', 'Hybrid')),
  fee numeric(12, 2) not null default 0,
  seats integer,
  status text not null default 'planned' check (status in ('planned', 'running', 'completed', 'cancelled')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists batches_start_idx on batches (start_date desc nulls last);

create table if not exists batch_members (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references batches (id) on delete cascade,
  enrollment_id uuid not null references enrollments (id) on delete cascade,
  fee numeric(12, 2) not null default 0,
  paid numeric(12, 2) not null default 0,
  -- [{ "id", "amount", "date", "mode", "reference", "note" }]
  payments jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (batch_id, enrollment_id)
);
create index if not exists batch_members_enrollment_idx on batch_members (enrollment_id);

/* ── Messages & templates ────────────────────────────────── */

create table if not exists message_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  channel text not null default 'email' check (channel in ('email', 'whatsapp')),
  subject text not null default '',
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('email', 'whatsapp')),
  to_name text not null default '',
  to_email text not null default '',
  to_phone text not null default '',
  subject text not null default '',
  body text not null,
  status text not null check (status in ('sent', 'failed', 'opened')),
  error text not null default '',
  contact_id uuid references contacts (id) on delete set null,
  related_type text not null default '',
  related_id text not null default '',
  template_id uuid references message_templates (id) on delete set null,
  batch_id uuid references batches (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists messages_created_idx on messages (created_at desc);
create index if not exists messages_contact_idx on messages (contact_id);

/* ── Blog and uploaded images ────────────────────────────── */

create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  filename text not null default '',
  content_type text not null,
  size integer not null,
  data bytea not null,
  alt text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  cover_media_id uuid references media (id) on delete set null,
  author text not null default 'AIxperts Labs',
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  seo_title text not null default '',
  seo_description text not null default '',
  focus_keyword text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blog_posts_published_idx on blog_posts (status, published_at desc);

/* ── Work (case studies) and Lab ─────────────────────────── */

create table if not exists case_studies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,                      -- the result, e.g. "Every clinic call answered in Hindi"
  client text not null default '',
  sector text not null default '',
  capability text not null default 'software'
    check (capability in ('voice-ai', 'agentic-ai', 'llm-apps', 'generative-ai', 'software')),
  summary text not null default '',
  challenge text not null default '',
  solution text not null default '',
  content text not null default '',         -- optional longer story, Markdown
  metrics jsonb not null default '[]',      -- [{ "value": "4 min", "label": "first reply" }], up to 4
  stack text[] not null default '{}',
  quote text not null default '',
  quote_author text not null default '',
  quote_role text not null default '',
  cover_media_id uuid references media (id) on delete set null,
  featured boolean not null default false,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists case_studies_live_idx on case_studies (status, featured desc, sort_order, published_at desc);

create table if not exists lab_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null default '',
  stage text not null default 'research' check (stage in ('research', 'pilot', 'live')),
  capability text not null default 'software'
    check (capability in ('voice-ai', 'agentic-ai', 'llm-apps', 'generative-ai', 'software')),
  link text not null default '',
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

/* ── Website content, SEO and settings ───────────────────── */

-- One row per editable block: "contact", "social", "testimonials", "partners", "team"
create table if not exists site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists seo_pages (
  path text primary key,
  title text not null default '',
  description text not null default '',
  og_image text not null default '',
  noindex boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists seo_keywords (
  id uuid primary key default gen_random_uuid(),
  keyword text not null,
  target_path text not null default '/',
  priority integer not null default 2 check (priority between 1 and 3),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Failed admin logins per IP (8 per 15 minutes)
create table if not exists admin_login_attempts (
  ip text primary key,
  first_at timestamptz not null default now(),
  count integer not null default 0
);

-- Site assistant messages per visitor IP (limits running cost)
create table if not exists assistant_usage (
  ip text primary key,
  first_at timestamptz not null default now(),
  count integer not null default 0
);

/* ── updated_at triggers and Row Level Security ──────────── */

do $$
declare t text;
begin
  foreach t in array array['contacts', 'submissions', 'enrollments', 'certificates', 'batches', 'batch_members',
                           'message_templates', 'blog_posts', 'case_studies', 'lab_items', 'site_content', 'seo_pages', 'settings']
  loop
    execute format('drop trigger if exists %I_updated_at on %I', t, t);
    execute format('create trigger %I_updated_at before update on %I for each row execute function set_updated_at()', t, t);
  end loop;

  foreach t in array array['contacts', 'submissions', 'enrollments', 'certificates', 'batches', 'batch_members',
                           'message_templates', 'messages', 'media', 'blog_posts', 'case_studies', 'lab_items', 'site_content', 'seo_pages',
                           'seo_keywords', 'settings', 'admin_login_attempts', 'assistant_usage']
  loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

/* ── Starter message templates (only added once) ─────────── */

insert into message_templates (name, channel, subject, body)
select * from (values
  ('Thanks for your enquiry', 'email', 'Thanks for contacting AIxperts Labs',
   'Hi {{name}},' || chr(10) || chr(10) || 'Thanks for getting in touch. I''d like to understand what you need in a short call. When would suit you this week?' || chr(10) || chr(10) || 'AIxperts Labs'),
  ('Batch start reminder', 'email', 'Your batch starts on {{batchStart}}',
   'Hi {{name}},' || chr(10) || chr(10) || 'This is a reminder that your {{program}} batch ({{batchCode}}) starts on {{batchStart}}. Schedule: {{schedule}}.' || chr(10) || chr(10) || 'Your enrollment ID is {{enrollmentId}}.' || chr(10) || chr(10) || 'AIxperts Labs'),
  ('Fee reminder', 'whatsapp', '',
   'Hi {{name}}, a gentle reminder that {{balance}} is pending for your {{program}} batch ({{batchCode}}). Reply here if you have any questions. - AIxperts Labs'),
  ('Certificate ready', 'email', 'Your certificate is ready',
   'Hi {{name}},' || chr(10) || chr(10) || 'Congratulations on completing {{program}}. Your certificate number is {{certificateId}}. Anyone can verify it at https://aixpertslabs.com/academy#certificates.' || chr(10) || chr(10) || 'AIxperts Labs')
) as v(name, channel, subject, body)
where not exists (select 1 from message_templates);
