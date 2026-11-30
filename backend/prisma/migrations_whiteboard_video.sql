-- =========================================================================
-- CodeAssess-SLM AI Whiteboard Video Learning System
-- Complete Supabase PostgreSQL + pgvector Migration (Section 11)
-- Safe, idempotent migration (preserves all existing platform tables)
-- =========================================================================

create extension if not exists vector;
create extension if not exists pgcrypto;

-- 1. Learning Chunks (RAG Knowledge Base)
-- Uses 384-dim vectors (BAAI/bge-small-en-v1.5) or adjust to 768 for bge-base-en-v1.5
create table if not exists public.learning_chunks (
    id uuid primary key default gen_random_uuid(),
    content text not null,
    topic text not null,
    category text not null,
    level text not null default 'beginner',
    prerequisites text[] default '{}',
    source text,
    is_approved boolean not null default true,
    embedding vector(384),
    created_at timestamptz not null default now()
);

create index if not exists idx_learning_chunks_topic_cat
    on public.learning_chunks (category, topic, level);

create index if not exists idx_learning_chunks_hnsw
    on public.learning_chunks using hnsw (embedding vector_cosine_ops);

create or replace function public.match_learning_chunks(
    query_embedding vector(384),
    match_count int default 8,
    filter_topic text default null,
    filter_category text default null
)
returns table (
    id uuid,
    content text,
    topic text,
    category text,
    level text,
    prerequisites text[],
    source text,
    similarity float
)
language sql stable
as $$
    select
        lc.id, lc.content, lc.topic, lc.category, lc.level, lc.prerequisites, lc.source,
        1 - (lc.embedding <=> query_embedding) as similarity
    from public.learning_chunks lc
    where lc.is_approved = true
      and (filter_topic is null or lc.topic ilike '%' || filter_topic || '%')
      and (filter_category is null or lc.category = filter_category)
    order by lc.embedding <=> query_embedding
    limit greatest(1, least(match_count, 20));
$$;

-- 2. Video Generation Jobs
create table if not exists public.video_jobs (
    id uuid primary key default gen_random_uuid(),
    user_id text not null,
    topic_id text not null,
    topic text not null,
    category text not null,
    level text not null default 'beginner',
    language text not null default 'English',
    mode text not null check (mode in ('standard', 'personalized')),
    fingerprint text not null,
    status text not null default 'queued'
        check (status in ('queued', 'retrieving', 'generating_script', 'validating', 'rendering', 'uploading', 'completed', 'failed')),
    progress int not null default 0 check (progress between 0 and 100),
    lesson_id uuid,
    video_path text,
    subtitle_path text,
    lesson_json jsonb,
    render_time_ms int default 0,
    error_message text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_video_jobs_user_created on public.video_jobs(user_id, created_at desc);
create index if not exists idx_video_jobs_fingerprint on public.video_jobs(fingerprint, status);

-- 3. Standard Lessons (Admin-reviewed & published cache)
create table if not exists public.standard_lessons (
    id uuid primary key default gen_random_uuid(),
    topic_id text not null,
    topic_key text not null,
    category text not null,
    level text not null default 'beginner',
    language text not null default 'English',
    title text not null,
    learning_objectives jsonb not null default '[]'::jsonb,
    prerequisites jsonb not null default '[]'::jsonb,
    lesson_json jsonb not null,
    video_path text,
    subtitle_path text,
    duration_seconds float default 0.0,
    file_size_bytes bigint default 0,
    status text not null default 'draft'
        check (status in ('draft', 'rendering', 'approved', 'published', 'rejected', 'failed')),
    approved_by text,
    approved_at timestamptz,
    published_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique(topic_key, level, language)
);

-- 4. Personalized Lessons (Private to Student)
create table if not exists public.personalized_lessons (
    id uuid primary key default gen_random_uuid(),
    user_id text not null,
    topic_id text not null,
    topic text not null,
    category text not null,
    level text not null default 'beginner',
    language text not null default 'English',
    title text not null,
    knowledge_gap_summary text,
    lesson_json jsonb not null,
    video_path text,
    subtitle_path text,
    duration_seconds float default 0.0,
    file_size_bytes bigint default 0,
    created_at timestamptz not null default now()
);

create index if not exists idx_personalized_lessons_user on public.personalized_lessons(user_id, topic_id, created_at desc);

-- 5. Lesson Chapters (Synchronized Timestamps)
create table if not exists public.lesson_chapters (
    id uuid primary key default gen_random_uuid(),
    lesson_id uuid not null,
    lesson_type text not null check (lesson_type in ('standard', 'personalized')),
    step_index int not null,
    heading text not null,
    visual_kind text not null,
    start_time_sec float not null,
    end_time_sec float not null,
    created_at timestamptz not null default now()
);

create index if not exists idx_lesson_chapters_lesson on public.lesson_chapters(lesson_id, step_index);

-- 6. Video Transcripts & Subtitles
create table if not exists public.video_transcripts (
    id uuid primary key default gen_random_uuid(),
    lesson_id uuid not null,
    lesson_type text not null check (lesson_type in ('standard', 'personalized')),
    full_transcript text not null,
    segments_json jsonb not null default '[]'::jsonb,
    vtt_content text not null,
    created_at timestamptz not null default now()
);

create index if not exists idx_video_transcripts_lesson on public.video_transcripts(lesson_id);

-- 7. Student Video Progress
create table if not exists public.student_video_progress (
    id uuid primary key default gen_random_uuid(),
    user_id text not null,
    lesson_id uuid not null,
    topic_id text not null,
    watched_seconds float not null default 0.0,
    duration_seconds float not null default 0.0,
    completed_chapters jsonb not null default '[]'::jsonb,
    is_completed boolean not null default false,
    last_position_sec float not null default 0.0,
    updated_at timestamptz not null default now(),
    unique(user_id, lesson_id)
);

-- 8. Topic Mastery (Combines Video + Practice + Assessments + Mistakes)
create table if not exists public.topic_mastery (
    user_id text not null,
    topic_id text not null,
    category text not null,
    videos_watched int not null default 0,
    practice_attempts int not null default 0,
    practice_correct int not null default 0,
    assessment_score float default 0.0,
    repeated_mistakes int not null default 0,
    mastery_score float not null default 0.0,
    needs_revision boolean not null default false,
    recommended_prerequisite text,
    updated_at timestamptz not null default now(),
    primary key (user_id, topic_id)
);

-- 9. Video Feedback
create table if not exists public.video_feedback (
    id uuid primary key default gen_random_uuid(),
    user_id text not null,
    lesson_id uuid not null,
    rating int not null check (rating between 1 and 5),
    clarity_ok boolean default true,
    comment text,
    created_at timestamptz not null default now()
);

-- Updated_at trigger helper
create or replace function public.set_whiteboard_updated_at()
returns trigger language plpgsql as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_video_jobs_updated_at on public.video_jobs;
create trigger trg_video_jobs_updated_at
before update on public.video_jobs
for each row execute function public.set_whiteboard_updated_at();

-- Row Level Security (RLS)
alter table public.learning_chunks enable row level security;
alter table public.video_jobs enable row level security;
alter table public.standard_lessons enable row level security;
alter table public.personalized_lessons enable row level security;
alter table public.lesson_chapters enable row level security;
alter table public.video_transcripts enable row level security;
alter table public.student_video_progress enable row level security;
alter table public.topic_mastery enable row level security;
alter table public.video_feedback enable row level security;

-- RLS Policies (Service role bypasses RLS; user tokens enforce strict isolation)
do $$
begin
    if not exists (select 1 from pg_policies where policyname = 'wb_read_approved_chunks') then
        create policy "wb_read_approved_chunks" on public.learning_chunks
            for select using (is_approved = true);
    end if;
    if not exists (select 1 from pg_policies where policyname = 'wb_users_own_jobs') then
        create policy "wb_users_own_jobs" on public.video_jobs
            for select using (auth.uid()::text = user_id);
    end if;
    if not exists (select 1 from pg_policies where policyname = 'wb_read_published_standard') then
        create policy "wb_read_published_standard" on public.standard_lessons
            for select using (status = 'published');
    end if;
    if not exists (select 1 from pg_policies where policyname = 'wb_users_own_personalized') then
        create policy "wb_users_own_personalized" on public.personalized_lessons
            for select using (auth.uid()::text = user_id);
    end if;
    if not exists (select 1 from pg_policies where policyname = 'wb_users_own_progress') then
        create policy "wb_users_own_progress" on public.student_video_progress
            for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);
    end if;
    if not exists (select 1 from pg_policies where policyname = 'wb_users_own_mastery') then
        create policy "wb_users_own_mastery" on public.topic_mastery
            for select using (auth.uid()::text = user_id);
    end if;
end $$;

-- Private Storage Bucket: `codeassess-videos` (public: false)
-- Create in Supabase Storage UI or via service-role API:
-- insert into storage.buckets (id, name, public) values ('codeassess-videos', 'codeassess-videos', false) on conflict do nothing;
