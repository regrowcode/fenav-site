-- ============================================================================
-- EFMA (Escuela de Formación Ministerial / Apostólica y Profética) - FENAV
-- Migración Inicial: Esquema Relacional, Triggers, Storage y Row Level Security
-- ============================================================================

-- Extensiones necesarias
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABLA: profiles (vinculada a auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text not null default '',
    email text,
    phone text,
    country text not null default 'Venezuela',
    state_city text default '',
    church_name text default '',
    ministry_role text default '',
    years_in_ministry integer default 0,
    role text not null default 'student' check (role in ('student', 'mentor', 'church_admin', 'admin')),
    avatar_url text,
    preferred_lang text not null default 'es' check (preferred_lang in ('es', 'en', 'pt')),
    onboarding_completed boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. TABLAS: churches y church_memberships (Platzi para Iglesias)
-- ----------------------------------------------------------------------------
create table if not exists public.churches (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    pastor_name text not null default '',
    country text not null default 'Venezuela',
    state_city text not null default '',
    affiliation_type text not null default 'externa' check (affiliation_type in ('afiliada', 'hija', 'externa')),
    invite_code text unique not null,
    seat_limit integer not null default 25,
    is_active boolean not null default true,
    created_at timestamptz not null default now()
);

create table if not exists public.church_memberships (
    id uuid primary key default gen_random_uuid(),
    church_id uuid not null references public.churches(id) on delete cascade,
    user_id uuid not null references public.profiles(id) on delete cascade,
    role_in_church text not null default 'member' check (role_in_church in ('member', 'leader', 'pastor_admin')),
    status text not null default 'active' check (status in ('active', 'pending', 'inactive')),
    joined_at timestamptz not null default now(),
    unique (church_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 3. TABLAS DEL CATÁLOGO: schools, courses, lessons
-- ----------------------------------------------------------------------------
create table if not exists public.schools (
    id uuid primary key default gen_random_uuid(),
    slug text unique not null,
    title text not null,
    subtitle text not null default '',
    description text not null default '',
    philosophy text default '',
    duration_label text not null default 'A tu ritmo',
    modality_label text not null default '100% Online / Híbrida',
    access_mode text not null default 'open' check (access_mode in ('open', 'application_required')),
    badge_color text not null default 'gold',
    graduate_profile jsonb not null default '[]'::jsonb,
    principles jsonb not null default '[]'::jsonb,
    order_index integer not null default 0,
    is_published boolean not null default true,
    created_at timestamptz not null default now()
);

create table if not exists public.courses (
    id uuid primary key default gen_random_uuid(),
    school_id uuid not null references public.schools(id) on delete cascade,
    slug text unique not null,
    module_number integer not null default 1,
    title text not null,
    description text not null default '',
    instructor_name text not null default 'Equipo Docente EFMA',
    level text not null default 'basico' check (level in ('basico', 'intermedio', 'avanzado')),
    estimated_minutes integer not null default 90,
    thumbnail_url text,
    order_index integer not null default 0,
    is_published boolean not null default true,
    created_at timestamptz not null default now()
);

create table if not exists public.lessons (
    id uuid primary key default gen_random_uuid(),
    course_id uuid not null references public.courses(id) on delete cascade,
    slug text not null,
    title text not null,
    summary text not null default '',
    practical_content text not null default '',
    biblical_refs text default '',
    video_provider text not null default 'youtube' check (video_provider in ('youtube', 'vimeo', 'bunny', 'hls', 'none')),
    video_id text default '',
    audio_url text default '',
    pdf_guide_url text default '',
    duration_seconds integer not null default 900,
    is_free_preview boolean not null default false,
    order_index integer not null default 0,
    created_at timestamptz not null default now(),
    unique (course_id, slug)
);

-- ----------------------------------------------------------------------------
-- 4. INSCRIPCIONES, PROGRESO, NOTAS Y COMUNIDAD
-- ----------------------------------------------------------------------------
create table if not exists public.enrollments (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    school_id uuid not null references public.schools(id) on delete cascade,
    status text not null default 'active' check (status in ('active', 'conditional', 'basic_level', 'completed', 'suspended')),
    certification_track text not null default 'basico' check (certification_track in ('basico', 'intermedio', 'avanzado')),
    mentor_id uuid references public.profiles(id) on delete set null,
    development_plan text default '',
    enrolled_at timestamptz not null default now(),
    unique (user_id, school_id)
);

create table if not exists public.lesson_progress (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    lesson_id uuid not null references public.lessons(id) on delete cascade,
    completed boolean not null default false,
    watched_seconds integer not null default 0,
    last_position_seconds integer not null default 0,
    completed_at timestamptz,
    updated_at timestamptz not null default now(),
    unique (user_id, lesson_id)
);

create table if not exists public.lesson_notes (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    lesson_id uuid not null references public.lessons(id) on delete cascade,
    content text not null default '',
    updated_at timestamptz not null default now(),
    unique (user_id, lesson_id)
);

create table if not exists public.lesson_comments (
    id uuid primary key default gen_random_uuid(),
    lesson_id uuid not null references public.lessons(id) on delete cascade,
    user_id uuid not null references public.profiles(id) on delete cascade,
    parent_id uuid references public.lesson_comments(id) on delete cascade,
    content text not null,
    is_pinned boolean not null default false,
    created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. POSTULACIONES Y EVALUACIÓN DE CANDIDATOS (PDF págs. 13-17)
-- ----------------------------------------------------------------------------
create table if not exists public.applications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    school_id uuid not null references public.schools(id) on delete cascade,
    -- Datos personales y ministeriales
    full_name text not null,
    age integer,
    marital_status text default '',
    spouse_name text default '',
    spouse_support text default '',
    country text not null default 'Venezuela',
    state_city text not null default '',
    church_network text not null default '',
    years_in_ministry integer not null default 0,
    ministry_role text not null default '',
    -- Referencias (Pastor principal, Líder de cobertura, Referencia personal)
    references_json jsonb not null default '[]'::jsonb,
    -- Historial y autovaloración
    calling_essay text not null default '',
    projects_led text default '',
    leadership_experience text default '',
    crisis_handling text default '',
    strengths text default '',
    improvement_areas text default '',
    expectations text default '',
    -- Declaración
    unresolved_scandal boolean not null default false,
    scandal_details text default '',
    agrees_to_process boolean not null default true,
    -- Instrumento 1: Autoevaluación de carácter (escala 1-5 en 8 áreas)
    character_self_eval jsonb not null default '{}'::jsonb,
    -- Revisión de mentores/coordinadores (Instrumentos 2, 3, 4 y Matriz de decisión)
    status text not null default 'pending' check (
        status in ('pending', 'references_check', 'interview', 'approved', 'conditional', 'basic_level', 'rejected')
    ),
    references_verified boolean not null default false,
    interview_completed boolean not null default false,
    mentor_notes text default '',
    decision_notes text default '',
    evaluated_by uuid references public.profiles(id) on delete set null,
    evaluated_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. PROYECTOS PRÁCTICOS, PORTAFOLIO, APORTES Y CERTIFICADOS
-- ----------------------------------------------------------------------------
create table if not exists public.practical_submissions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    course_id uuid not null references public.courses(id) on delete cascade,
    title text not null,
    submission_type text not null default 'project' check (submission_type in ('project', 'prophetic_portfolio', 'reflection')),
    content text not null default '',
    attachment_url text default '',
    status text not null default 'submitted' check (status in ('submitted', 'reviewed', 'approved', 'needs_revision')),
    mentor_feedback text default '',
    reviewed_by uuid references public.profiles(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.payment_reports (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    church_id uuid references public.churches(id) on delete set null,
    plan_type text not null default 'individual_monthly' check (plan_type in ('individual_monthly', 'church_pack', 'scholarship', 'pilot_free')),
    method text not null default 'pago_movil' check (method in ('pago_movil', 'zelle', 'binance', 'stripe', 'transferencia')),
    amount_usd numeric(10, 2) not null default 0,
    amount_ves numeric(14, 2) default 0,
    reference_number text not null default '',
    receipt_url text default '',
    notes text default '',
    status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
    verified_by uuid references public.profiles(id) on delete set null,
    created_at timestamptz not null default now()
);

create table if not exists public.certificates (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    school_id uuid references public.schools(id) on delete set null,
    course_id uuid references public.courses(id) on delete set null,
    recipient_name text not null,
    title text not null,
    certification_level text not null default 'Nivel 1: Formación Básica Aprobada',
    verification_code text unique not null,
    issued_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. ÍNDICES DE RENDIMIENTO
-- ----------------------------------------------------------------------------
create index if not exists idx_courses_school_id on public.courses(school_id, order_index);
create index if not exists idx_lessons_course_id on public.lessons(course_id, order_index);
create index if not exists idx_enrollments_user_id on public.enrollments(user_id);
create index if not exists idx_lesson_progress_user on public.lesson_progress(user_id, lesson_id);
create index if not exists idx_lesson_comments_lesson on public.lesson_comments(lesson_id, created_at desc);
create index if not exists idx_applications_user on public.applications(user_id);
create index if not exists idx_applications_status on public.applications(status, created_at desc);
create index if not exists idx_certificates_code on public.certificates(verification_code);

-- ----------------------------------------------------------------------------
-- 8. FUNCIONES AUXILIARES Y TRIGGERS
-- ----------------------------------------------------------------------------

-- Auto-creación de perfil al registrarse en Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.profiles (id, full_name, email, avatar_url)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
        new.email,
        new.raw_user_meta_data ->> 'avatar_url'
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- Verificar si el usuario actual es mentor o admin (evita recursión en RLS)
create or replace function public.is_efma_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1
        from public.profiles
        where id = auth.uid()
          and role in ('admin', 'mentor')
    );
$$;

-- Verificar si el usuario actual es admin
create or replace function public.is_efma_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1
        from public.profiles
        where id = auth.uid()
          and role = 'admin'
    );
$$;

-- Actualizar timestamp updated_at automáticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
    for each row execute function public.set_updated_at();

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at before update on public.applications
    for each row execute function public.set_updated_at();

-- Al aprobar una postulación, crear/actualizar automáticamente la inscripción
create or replace function public.sync_enrollment_on_application_decision()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    if new.status in ('approved', 'conditional', 'basic_level') and (old.status is distinct from new.status) then
        insert into public.enrollments (user_id, school_id, status, certification_track, mentor_id, development_plan)
        values (
            new.user_id,
            new.school_id,
            case
                when new.status = 'approved' then 'active'
                when new.status = 'conditional' then 'conditional'
                else 'basic_level'
            end,
            case
                when new.status = 'approved' then 'intermedio'
                else 'basico'
            end,
            new.evaluated_by,
            coalesce(new.decision_notes, '')
        )
        on conflict (user_id, school_id) do update
        set status = excluded.status,
            mentor_id = coalesce(excluded.mentor_id, public.enrollments.mentor_id),
            development_plan = excluded.development_plan;
    end if;
    return new;
end;
$$;

drop trigger if exists trg_application_approved_enroll on public.applications;
create trigger trg_application_approved_enroll
    after update on public.applications
    for each row execute function public.sync_enrollment_on_application_decision();

-- ----------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.churches enable row level security;
alter table public.church_memberships enable row level security;
alter table public.schools enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.lesson_notes enable row level security;
alter table public.lesson_comments enable row level security;
alter table public.applications enable row level security;
alter table public.practical_submissions enable row level security;
alter table public.payment_reports enable row level security;
alter table public.certificates enable row level security;

-- PROFILES
create policy "profiles_select_own_or_staff" on public.profiles
    for select using (auth.uid() = id or public.is_efma_staff());
create policy "profiles_select_public_names_for_comments" on public.profiles
    for select to authenticated using (true);
create policy "profiles_update_own" on public.profiles
    for update using (auth.uid() = id)
    with check (auth.uid() = id and (role = (select role from public.profiles where id = auth.uid()) or public.is_efma_admin()));
create policy "profiles_admin_all" on public.profiles
    for all using (public.is_efma_admin());

-- CHURCHES
create policy "churches_select_active" on public.churches
    for select using (is_active = true or public.is_efma_staff());
create policy "churches_staff_manage" on public.churches
    for all using (public.is_efma_staff());

-- CHURCH MEMBERSHIPS
create policy "church_memberships_select_own_or_staff" on public.church_memberships
    for select using (auth.uid() = user_id or public.is_efma_staff());
create policy "church_memberships_insert_own" on public.church_memberships
    for insert with check (auth.uid() = user_id);
create policy "church_memberships_staff_manage" on public.church_memberships
    for all using (public.is_efma_staff());

-- SCHOOLS, COURSES, LESSONS (Catálogo visible públicamente; gestión solo staff)
create policy "schools_select_published" on public.schools
    for select using (is_published = true or public.is_efma_staff());
create policy "schools_staff_manage" on public.schools
    for all using (public.is_efma_staff());

create policy "courses_select_published" on public.courses
    for select using (is_published = true or public.is_efma_staff());
create policy "courses_staff_manage" on public.courses
    for all using (public.is_efma_staff());

create policy "lessons_select_all_published" on public.lessons
    for select using (
        exists (
            select 1 from public.courses c
            where c.id = lessons.course_id and c.is_published = true
        )
        or public.is_efma_staff()
    );
create policy "lessons_staff_manage" on public.lessons
    for all using (public.is_efma_staff());

-- ENROLLMENTS
create policy "enrollments_select_own_or_staff" on public.enrollments
    for select using (auth.uid() = user_id or public.is_efma_staff());
create policy "enrollments_insert_open_schools" on public.enrollments
    for insert with check (
        auth.uid() = user_id
        and exists (
            select 1 from public.schools s
            where s.id = enrollments.school_id and s.access_mode = 'open'
        )
    );
create policy "enrollments_staff_manage" on public.enrollments
    for all using (public.is_efma_staff());

-- LESSON PROGRESS
create policy "progress_own_all" on public.lesson_progress
    for all using (auth.uid() = user_id)
    with check (auth.uid() = user_id);
create policy "progress_staff_read" on public.lesson_progress
    for select using (public.is_efma_staff());

-- LESSON NOTES
create policy "notes_own_all" on public.lesson_notes
    for all using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

-- LESSON COMMENTS
create policy "comments_read_authenticated" on public.lesson_comments
    for select to authenticated using (true);
create policy "comments_insert_own" on public.lesson_comments
    for insert to authenticated with check (auth.uid() = user_id);
create policy "comments_delete_own_or_staff" on public.lesson_comments
    for delete using (auth.uid() = user_id or public.is_efma_staff());

-- APPLICATIONS
create policy "applications_select_own_or_staff" on public.applications
    for select using (auth.uid() = user_id or public.is_efma_staff());
create policy "applications_insert_own" on public.applications
    for insert with check (auth.uid() = user_id);
create policy "applications_update_staff" on public.applications
    for update using (public.is_efma_staff());

-- PRACTICAL SUBMISSIONS
create policy "submissions_own_all" on public.practical_submissions
    for all using (auth.uid() = user_id)
    with check (auth.uid() = user_id);
create policy "submissions_staff_manage" on public.practical_submissions
    for all using (public.is_efma_staff());

-- PAYMENT REPORTS
create policy "payments_own_select_insert" on public.payment_reports
    for select using (auth.uid() = user_id or public.is_efma_staff());
create policy "payments_own_insert" on public.payment_reports
    for insert with check (auth.uid() = user_id);
create policy "payments_staff_update" on public.payment_reports
    for update using (public.is_efma_staff());

-- CERTIFICATES (Verificación pública por código)
create policy "certificates_public_verify" on public.certificates
    for select using (true);
create policy "certificates_staff_manage" on public.certificates
    for all using (public.is_efma_staff());

-- ----------------------------------------------------------------------------
-- 10. STORAGE BUCKETS (Guías PDF offline, Portafolios y Avatares)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
    ('efma-resources', 'efma-resources', true),
    ('efma-portfolios', 'efma-portfolios', false),
    ('efma-avatars', 'efma-avatars', true)
on conflict (id) do nothing;

create policy "efma_resources_public_read" on storage.objects
    for select using (bucket_id = 'efma-resources');
create policy "efma_resources_staff_write" on storage.objects
    for insert with check (bucket_id = 'efma-resources' and public.is_efma_staff());

create policy "efma_avatars_public_read" on storage.objects
    for select using (bucket_id = 'efma-avatars');
create policy "efma_avatars_own_write" on storage.objects
    for insert with check (bucket_id = 'efma-avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "efma_portfolios_own_or_staff" on storage.objects
    for select using (
        bucket_id = 'efma-portfolios'
        and (auth.uid()::text = (storage.foldername(name))[1] or public.is_efma_staff())
    );
create policy "efma_portfolios_own_write" on storage.objects
    for insert with check (
        bucket_id = 'efma-portfolios'
        and auth.uid()::text = (storage.foldername(name))[1]
    );
