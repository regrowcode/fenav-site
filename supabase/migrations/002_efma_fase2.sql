-- ============================================================================
-- EFMA — Migración Fase 2 ("Raíz")
-- Portal de Iglesias (RPCs y RLS), Mejoras de Perfil, Prácticas, Aportes y Certificados
-- Ejecutar después de 001_efma_schema.sql en el SQL Editor de Supabase
-- ============================================================================

-- 1. Mejorar trigger handle_new_user() para guardar datos ministeriales del registro
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.profiles (
        id, full_name, email, avatar_url,
        country, state_city, church_name, ministry_role, onboarding_completed
    )
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
        new.email,
        new.raw_user_meta_data ->> 'avatar_url',
        coalesce(nullif(new.raw_user_meta_data ->> 'country', ''), 'Venezuela'),
        coalesce(new.raw_user_meta_data ->> 'state_city', ''),
        coalesce(new.raw_user_meta_data ->> 'church_name', ''),
        coalesce(new.raw_user_meta_data ->> 'ministry_role', ''),
        true
    )
    on conflict (id) do update set
        full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
        country = coalesce(nullif(excluded.country, ''), public.profiles.country),
        state_city = coalesce(nullif(excluded.state_city, ''), public.profiles.state_city),
        church_name = coalesce(nullif(excluded.church_name, ''), public.profiles.church_name),
        ministry_role = coalesce(nullif(excluded.ministry_role, ''), public.profiles.ministry_role);
    return new;
end;
$$;

-- 2. Campo estructurado opcional para Portafolio Profético en practical_submissions
alter table public.practical_submissions
    add column if not exists metadata_json jsonb not null default '{}'::jsonb;

-- 3. Campo de dueño/creador en churches para que pastores gestionen su congregación
alter table public.churches
    add column if not exists created_by uuid references public.profiles(id) on delete set null;

-- 4. Función auxiliar: verificar si el usuario es pastor/admin de una iglesia específica
create or replace function public.is_church_pastor_admin(p_church_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1
        from public.church_memberships
        where church_id = p_church_id
          and user_id = auth.uid()
          and role_in_church = 'pastor_admin'
          and status = 'active'
    ) or public.is_efma_staff();
$$;

-- Políticas adicionales para que pastores creen y administren su iglesia
drop policy if exists "churches_authenticated_create" on public.churches;
create policy "churches_authenticated_create" on public.churches
    for insert to authenticated
    with check (auth.uid() = created_by);

drop policy if exists "churches_pastor_update" on public.churches;
create policy "churches_pastor_update" on public.churches
    for update using (public.is_church_pastor_admin(id));

drop policy if exists "church_memberships_select_church_pastor" on public.church_memberships;
create policy "church_memberships_select_church_pastor" on public.church_memberships
    for select using (public.is_church_pastor_admin(church_id));

-- 5. RPC: Unirse a una iglesia usando código de invitación (valida cupos seat_limit)
create or replace function public.join_church_by_code(p_invite_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_user_id uuid := auth.uid();
    v_church public.churches%rowtype;
    v_current_count integer;
begin
    if v_user_id is null then
        raise exception 'Debes iniciar sesión para unirte a una iglesia.';
    end if;

    select * into v_church
    from public.churches
    where upper(invite_code) = upper(trim(p_invite_code))
      and is_active = true
    limit 1;

    if v_church.id is null then
        raise exception 'Código de iglesia no encontrado o inactivo.';
    end if;

    select count(*) into v_current_count
    from public.church_memberships
    where church_id = v_church.id and status = 'active';

    if v_current_count >= v_church.seat_limit then
        raise exception 'Esta iglesia alcanzó su límite de % cupos activos. Contacta a coordinación FENAV para ampliar licencias.', v_church.seat_limit;
    end if;

    insert into public.church_memberships (church_id, user_id, role_in_church, status)
    values (v_church.id, v_user_id, 'member', 'active')
    on conflict (church_id, user_id) do update set status = 'active';

    update public.profiles
    set church_name = v_church.name
    where id = v_user_id;

    return jsonb_build_object(
        'church_id', v_church.id,
        'church_name', v_church.name,
        'invite_code', v_church.invite_code
    );
end;
$$;

-- 6. RPC: Registrar una nueva iglesia y asignar al creador como pastor_admin
create or replace function public.create_church_with_admin(
    p_name text,
    p_pastor_name text,
    p_country text,
    p_state_city text,
    p_affiliation_type text default 'externa'
)
returns public.churches
language plpgsql
security definer
set search_path = public
as $$
declare
    v_user_id uuid := auth.uid();
    v_code text;
    v_church public.churches%rowtype;
begin
    if v_user_id is null then
        raise exception 'Debes iniciar sesión para registrar tu iglesia.';
    end if;

    v_code := 'EFMA-' || upper(substr(regexp_replace(p_name, '[^a-zA-Z0-9]', '', 'g'), 1, 6)) || '-' || floor(100 + random() * 899)::int::text;

    insert into public.churches (
        name, pastor_name, country, state_city, affiliation_type,
        invite_code, seat_limit, is_active, created_by
    )
    values (
        trim(p_name), trim(p_pastor_name), coalesce(nullif(trim(p_country), ''), 'Venezuela'),
        trim(p_state_city),
        case when p_affiliation_type in ('afiliada', 'hija', 'externa') then p_affiliation_type else 'externa' end,
        v_code, 25, true, v_user_id
    )
    returning * into v_church;

    insert into public.church_memberships (church_id, user_id, role_in_church, status)
    values (v_church.id, v_user_id, 'pastor_admin', 'active')
    on conflict (church_id, user_id) do update set role_in_church = 'pastor_admin', status = 'active';

    update public.profiles
    set church_name = v_church.name
    where id = v_user_id;

    return v_church;
end;
$$;

-- 7. RPC: Obtener equipo de una iglesia con conteo de clases completadas (para el pastor)
create or replace function public.get_church_team_progress(p_church_id uuid)
returns table (
    user_id uuid,
    full_name text,
    email text,
    ministry_role text,
    role_in_church text,
    joined_at timestamptz,
    completed_lessons bigint
)
language sql
stable
security definer
set search_path = public
as $$
    select
        cm.user_id,
        p.full_name,
        p.email,
        p.ministry_role,
        cm.role_in_church,
        cm.joined_at,
        coalesce((
            select count(*)
            from public.lesson_progress lp
            where lp.user_id = cm.user_id and lp.completed = true
        ), 0) as completed_lessons
    from public.church_memberships cm
    join public.profiles p on p.id = cm.user_id
    where cm.church_id = p_church_id
      and cm.status = 'active'
      and (
          public.is_church_pastor_admin(p_church_id)
          or exists (
              select 1 from public.church_memberships self_cm
              where self_cm.church_id = p_church_id and self_cm.user_id = auth.uid()
          )
      )
    order by completed_lessons desc, cm.joined_at asc;
$$;

-- 8. Actualizar políticas de practical_submissions y payment_reports para consultas admin con perfiles
drop policy if exists "certificates_own_select" on public.certificates;
create policy "certificates_own_select" on public.certificates
    for select using (true);
