-- OnlineExamStation Production PostgreSQL Schema for Supabase
-- Run this inside Supabase SQL Editor:
-- https://supabase.com/dashboard/project/gqaznsackftpqwyxukft/sql/new

create extension if not exists "pgcrypto";

-- 1. Institutes (Multi-tenant coaching / school accounts + AI monthly credits)
create table if not exists public.institutes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null default 'Apex Horizon Academy',
  slug text unique not null,
  tagline text default 'AI-Powered Assessments, Live Classes & Rank Analytics',
  logo_initials text default 'AH',
  custom_domain text,
  theme_preset text default 'indigo-cyan',
  support_email text,
  plan_tier text default 'free' check (plan_tier in ('free', 'growth', 'pro', 'enterprise')),
  ai_monthly_credits integer not null default 500,
  ai_credits_used integer not null default 0,
  ai_reset_at timestamptz not null default (date_trunc('month', now()) + interval '1 month'),
  created_at timestamptz not null default now()
);

-- 2. User Profiles (Super Admin, Institute Owner, Teacher, Student)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  institute_id uuid references public.institutes(id) on delete set null,
  role text not null default 'student' check (role in ('super_admin', 'institute_owner', 'teacher', 'student')),
  full_name text not null,
  email text not null,
  phone text,
  batch_name text default 'Default Batch',
  created_at timestamptz not null default now()
);

-- 3. Questions (Answer keys protected from direct student select!)
create table if not exists public.questions (
  id text primary key,
  institute_id uuid references public.institutes(id) on delete cascade,
  subject text not null,
  topic text not null default 'General',
  q_type text not null default 'mcq' check (q_type in ('mcq', 'multi', 'numerical', 'subjective')),
  difficulty text not null default 'Medium',
  prompt text not null,
  options jsonb,
  translations jsonb default '{}'::jsonb, -- {"hi": {"prompt": "...", "options": [...]}, "ne": {...}}
  correct_answer text not null,
  marks numeric not null default 4,
  negative_marks numeric not null default 1,
  explanation text,
  created_by text default 'manual',
  created_at timestamptz not null default now()
);

-- 4. Exams
create table if not exists public.exams (
  id text primary key,
  institute_id uuid references public.institutes(id) on delete cascade,
  title text not null,
  subtitle text,
  category text default 'Custom',
  duration_minutes integer not null default 30,
  passing_percent numeric not null default 50,
  proctoring_mode text not null default 'Standard',
  allow_language_switch boolean not null default true,
  shuffle_questions boolean not null default false,
  published boolean not null default true,
  is_free boolean not null default true,
  price_inr integer not null default 0,
  price_usd integer not null default 0,
  banner_gradient text default 'from-indigo-600 via-violet-600 to-cyan-500',
  question_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. Exam Attempts & Proctoring Audit Logs
create table if not exists public.exam_attempts (
  id text primary key,
  exam_id text references public.exams(id) on delete cascade,
  institute_id uuid references public.institutes(id) on delete cascade,
  student_id uuid references auth.users(id) on delete set null,
  student_name text not null,
  student_email text not null,
  answers jsonb not null default '{}'::jsonb,
  score_obtained numeric not null default 0,
  max_score numeric not null default 0,
  percentage numeric not null default 0,
  accuracy numeric not null default 0,
  integrity_score integer not null default 100,
  violations jsonb not null default '[]'::jsonb,
  snapshot_urls jsonb not null default '[]'::jsonb,
  passed boolean not null default false,
  duration_used_seconds integer not null default 0,
  submitted_at timestamptz not null default now()
);

-- 6. AI Credit Ledger (Audit trail when FreeLLMAPI / Gemini / Grok runs)
create table if not exists public.ai_credit_ledger (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references public.institutes(id) on delete cascade,
  provider text not null, -- freellmapi | gemini | grok | ollama | lmstudio
  model text not null,
  action text not null, -- generate_questions | translate_exam
  credits_charged integer not null default 0,
  tokens_estimated integer not null default 0,
  created_at timestamptz not null default now()
);

-- 7. Payment Orders & Enrollments (Razorpay INR & Stripe International)
create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references public.institutes(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  buyer_email text not null,
  gateway text not null check (gateway in ('razorpay', 'stripe')),
  gateway_order_id text unique not null,
  item_type text not null check (item_type in ('plan_upgrade', 'bundle_purchase', 'ai_credits')),
  item_id text not null,
  amount numeric not null,
  currency text not null default 'INR',
  coupon_code text,
  status text not null default 'created' check (status in ('created', 'paid', 'failed')),
  created_at timestamptz not null default now()
);

-- 8. Live Classroom Real-Time Chat
create table if not exists public.live_class_messages (
  id uuid primary key default gen_random_uuid(),
  class_id text not null,
  sender_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security (RLS)
alter table public.institutes enable row level security;
alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.exams enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.ai_credit_ledger enable row level security;
alter table public.payment_orders enable row level security;
alter table public.live_class_messages enable row level security;

-- Basic safe starter policies (tighten per role in production)
create policy "Public read published exams" on public.exams
  for select using (published = true);

create policy "Owners manage their institute" on public.institutes
  for all using (auth.uid() = owner_id);

create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Students read own attempts" on public.exam_attempts
  for select using (auth.uid() = student_id);

create policy "Realtime chat read/insert for authenticated users" on public.live_class_messages
  for all using (auth.role() = 'authenticated');
