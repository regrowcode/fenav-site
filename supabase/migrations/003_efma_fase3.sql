-- ============================================================================
-- EFMA — Migración Fase 3 ("Fruto" - Consolidación Venezuela & LATAM)
-- Exámenes por Módulo, Emisión Automática de Certificados y Analíticas de Impacto
-- Ejecutar después de 002_efma_fase2.sql en el SQL Editor de Supabase
-- ============================================================================

-- 1. TABLA: course_quizzes (Exámenes interactivos por módulo)
create table if not exists public.course_quizzes (
    id uuid primary key default gen_random_uuid(),
    course_id uuid unique not null references public.courses(id) on delete cascade,
    title text not null,
    description text not null default '',
    passing_score integer not null default 70 check (passing_score between 50 and 100),
    questions jsonb not null default '[]'::jsonb,
    is_published boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 2. TABLA: quiz_attempts (Intentos de examen por estudiante)
create table if not exists public.quiz_attempts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    course_id uuid not null references public.courses(id) on delete cascade,
    quiz_id uuid references public.course_quizzes(id) on delete set null,
    score integer not null check (score between 0 and 100),
    passed boolean not null default false,
    answers_json jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists idx_quiz_attempts_user on public.quiz_attempts(user_id, course_id, created_at desc);

-- 3. ROW LEVEL SECURITY
alter table public.course_quizzes enable row level security;
alter table public.quiz_attempts enable row level security;

drop policy if exists "quizzes_select_published" on public.course_quizzes;
create policy "quizzes_select_published" on public.course_quizzes
    for select using (is_published = true or public.is_efma_staff());

drop policy if exists "quizzes_staff_manage" on public.course_quizzes;
create policy "quizzes_staff_manage" on public.course_quizzes
    for all using (public.is_efma_staff());

drop policy if exists "quiz_attempts_own_all" on public.quiz_attempts;
create policy "quiz_attempts_own_all" on public.quiz_attempts
    for all using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

drop policy if exists "quiz_attempts_staff_read" on public.quiz_attempts;
create policy "quiz_attempts_staff_read" on public.quiz_attempts
    for select using (public.is_efma_staff());

-- 4. RPC: Registrar intento de examen y emitir certificado automáticamente si aprueba
create or replace function public.submit_quiz_attempt(
    p_course_id uuid,
    p_score integer,
    p_passed boolean,
    p_answers jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_user_id uuid := auth.uid();
    v_quiz_id uuid;
    v_course public.courses%rowtype;
    v_profile public.profiles%rowtype;
    v_cert public.certificates%rowtype;
    v_code text;
begin
    if v_user_id is null then
        raise exception 'Debes iniciar sesión para presentar el examen.';
    end if;

    select id into v_quiz_id from public.course_quizzes where course_id = p_course_id limit 1;
    select * into v_course from public.courses where id = p_course_id;
    select * into v_profile from public.profiles where id = v_user_id;

    insert into public.quiz_attempts (user_id, course_id, quiz_id, score, passed, answers_json)
    values (v_user_id, p_course_id, v_quiz_id, p_score, p_passed, coalesce(p_answers, '[]'::jsonb));

    if p_passed and v_course.id is not null then
        select * into v_cert
        from public.certificates
        where user_id = v_user_id and course_id = p_course_id
        limit 1;

        if v_cert.id is null then
            v_code := 'EFMA-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

            insert into public.certificates (
                user_id, school_id, course_id, recipient_name, title,
                certification_level, verification_code
            )
            values (
                v_user_id,
                v_course.school_id,
                v_course.id,
                coalesce(nullif(v_profile.full_name, ''), v_profile.email, 'Estudiante EFMA'),
                v_course.title,
                case
                    when v_course.level = 'avanzado' then 'Nivel 3: Formación Ministerial Avanzada'
                    when v_course.level = 'intermedio' then 'Nivel 2: Formación Ministerial Intermedia'
                    else 'Nivel 1: Formación Básica Aprobada'
                end,
                v_code
            )
            returning * into v_cert;
        end if;
    end if;

    return jsonb_build_object(
        'passed', p_passed,
        'score', p_score,
        'certificate', case when v_cert.id is not null then to_jsonb(v_cert) else null end
    );
end;
$$;

-- 5. RPC: Analíticas de Impacto Longitudinal EFMA (Solo Staff / Mentores / Admin)
create or replace function public.get_efma_impact_analytics()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
    v_total_students bigint;
    v_total_churches bigint;
    v_completed_lessons bigint;
    v_passed_quizzes bigint;
    v_total_certificates bigint;
    v_pending_apps bigint;
    v_countries jsonb;
    v_top_courses jsonb;
begin
    if not public.is_efma_staff() then
        raise exception 'Acceso restringido al equipo coordinador EFMA.';
    end if;

    select count(*) into v_total_students from public.profiles;
    select count(*) into v_total_churches from public.churches where is_active = true;
    select count(*) into v_completed_lessons from public.lesson_progress where completed = true;
    select count(*) into v_passed_quizzes from public.quiz_attempts where passed = true;
    select count(*) into v_total_certificates from public.certificates;
    select count(*) into v_pending_apps from public.applications where status in ('pending', 'references_check', 'interview');

    select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_countries
    from (
        select coalesce(nullif(trim(country), ''), 'Venezuela') as country, count(*)::int as total
        from public.profiles
        group by 1
        order by total desc
        limit 8
    ) t;

    select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_top_courses
    from (
        select c.title, count(lp.id)::int as completions
        from public.courses c
        join public.lessons l on l.course_id = c.id
        left join public.lesson_progress lp on lp.lesson_id = l.id and lp.completed = true
        group by c.id, c.title
        order by completions desc
        limit 6
    ) t;

    return jsonb_build_object(
        'total_students', v_total_students,
        'total_churches', v_total_churches,
        'completed_lessons', v_completed_lessons,
        'passed_quizzes', v_passed_quizzes,
        'total_certificates', v_total_certificates,
        'pending_applications', v_pending_apps,
        'by_country', v_countries,
        'top_courses', v_top_courses
    );
end;
$$;

-- 6. SEED DE EXÁMENES INICIALES (Alineados al Pensum Oficial EFMA)
do $$
declare
    c_fund uuid;
    c_apos1 uuid;
    c_prof1 uuid;
    c_alin uuid;
begin
    select id into c_fund from public.courses where slug = 'fundamentos-liderazgo-servicio';
    select id into c_apos1 from public.courses where slug = 'apostolica-m1-identidad';
    select id into c_prof1 from public.courses where slug = 'profetica-m1-fundamentos';
    select id into c_alin from public.courses where slug = 'manejo-conflictos-apostolico-profetico';

    if c_fund is not null then
        insert into public.course_quizzes (course_id, title, description, passing_score, questions)
        values (
            c_fund,
            'Evaluación: Fundamentos del Ministerio y Liderazgo de Servicio',
            'Confirma tu dominio de los principios de carácter, cobertura legítima y ministerio quíntuple.',
            70,
            '[
                {
                    "q": "Según la filosofía de EFMA, ¿qué precede siempre a la autoridad espiritual legítima?",
                    "options": ["Un título ministerial reconocido", "El carácter probado y la fidelidad en el servicio", "El tamaño de la congregación", "El don sobrenatural sin supervisión"],
                    "correct": 1,
                    "explanation": "En el diseño bíblico y en EFMA, el carácter y el servicio fiel preceden la autoridad; un don sin carácter destruye."
                },
                {
                    "q": "¿Cuál es la postura bíblica frente al ministerio independiente o de \"lobo solitario\"?",
                    "options": ["Es recomendable para evitar conflictos", "Solo aplica a pastores jóvenes", "Contradice el diseño del Cuerpo de Cristo que exige cobertura y rendición de cuentas", "Depende de la denominación"],
                    "correct": 2,
                    "explanation": "Hebreos 13:17 y 1 Pedro 5 establecen que todo ministro opera bajo cobertura y sujeción saludable."
                },
                {
                    "q": "¿Cuál es el propósito principal del ministerio quíntuple en Efesios 4:11-13?",
                    "options": ["Centralizar toda la obra en una persona", "Perfeccionar a los santos para la obra del ministerio y edificar el cuerpo", "Competir entre dones", "Sustituir a la iglesia local"],
                    "correct": 1,
                    "explanation": "Efesios 4:12 enseña que el propósito es equipar a los santos y edificar el cuerpo de Cristo hasta la madurez."
                },
                {
                    "q": "¿Cuál de estos es un principio rector de EFMA para Venezuela y Latinoamérica?",
                    "options": ["Acumular seguidores en una sola sede", "Formar padres espirituales que multiplican, no jefes controladores", "Copiar modelos extranjeros sin contexto", "Evitar la administración financiera"],
                    "correct": 1,
                    "explanation": "EFMA forma padres espirituales que multiplican líderes y contextualizan el ministerio a la realidad local."
                }
            ]'::jsonb
        ) on conflict (course_id) do nothing;
    end if;

    if c_apos1 is not null then
        insert into public.course_quizzes (course_id, title, description, passing_score, questions)
        values (
            c_apos1,
            'Evaluación Módulo 1: Identidad Apostólica y Fundamentos Bíblicos',
            'Valida tu comprensión exegética del apóstol en el NT, roles y paternidad espiritual.',
            75,
            '[
                {
                    "q": "¿Cómo describe EFMA la diferencia entre un apóstol como padre espiritual y un jefe controlador?",
                    "options": ["El padre espiritual levanta hijos y los suelta a su destino; el controlador retiene", "No existe diferencia práctica", "El apóstol nunca delega decisiones", "El padre espiritual evita corregir"],
                    "correct": 0,
                    "explanation": "La paternidad apostólica genuina (1 Corintios 4:15) celebra cuando los hijos formados crecen y son enviados."
                },
                {
                    "q": "¿Qué distingue la visión apostólica frente a una visión meramente congregacional?",
                    "options": ["Solo predicar en eventos grandes", "Desarrollar visión territorial y de esferas de influencia (educación, economía, familia, gobierno)", "Desvincularse de la iglesia local", "Reemplazar a los pastores locales"],
                    "correct": 1,
                    "explanation": "La Escuela Apostólica forma líderes con visión territorial capaces de impactar ciudades y esferas de la sociedad."
                },
                {
                    "q": "¿Qué figuras del Nuevo Testamento se estudian en el Módulo 1 como referentes apostólicos?",
                    "options": ["Solo los doce discípulos originales", "Pablo, Bernabé, Andrónico y Junias", "Únicamente Timoteo y Tito", "Solo líderes del Antiguo Testamento"],
                    "correct": 1,
                    "explanation": "El estudio exegético de Efesios 4, 1 Corintios 12 y Romanos 16 analiza a Pablo, Bernabé, Andrónico y Junias."
                },
                {
                    "q": "¿Cuál es la actitud correcta del líder apostólico cuando alguien a quien formó lo supera en alcance?",
                    "options": ["Limitar su ministerio para mantener jerarquía", "Celebrar su fruto con espíritu de padre", "Pedirle que cambie de ciudad", "Competir por protagonismo"],
                    "correct": 1,
                    "explanation": "El espíritu de padre se verifica en el gozo genuino por el crecimiento y la multiplicación de sus hijos espirituales."
                }
            ]'::jsonb
        ) on conflict (course_id) do nothing;
    end if;

    if c_prof1 is not null then
        insert into public.course_quizzes (course_id, title, description, passing_score, questions)
        values (
            c_prof1,
            'Evaluación Módulo 1: Fundamentos Bíblicos de la Profecía',
            'Verifica tu dominio de 1 Corintios 14, carácter profético y límites bíblicos.',
            75,
            '[
                {
                    "q": "Según 1 Corintios 14:3, ¿cuál es el propósito central de la profecía en la iglesia?",
                    "options": ["Controlar decisiones personales y financieras", "Edificar, exhortar y consolar", "Adivinar el futuro por espectáculo", "Demostrar superioridad espiritual"],
                    "correct": 1,
                    "explanation": "1 Corintios 14:3 establece claramente que quien profetiza habla para edificación, exhortación y consolación."
                },
                {
                    "q": "¿Cuál es el énfasis principal de la Escuela Profética de EFMA?",
                    "options": ["El carisma en plataforma", "El carácter probado antes que el don", "La cantidad de visiones diarias", "La independencia de cualquier cobertura"],
                    "correct": 1,
                    "explanation": "El principio rector de EFMA enseña que un don sin carácter destruye, y el profeta es un siervo, no una estrella."
                },
                {
                    "q": "¿Qué debe ocurrir con toda revelación o palabra profética corporativa según los protocolos de EFMA?",
                    "options": ["Debe publicarse inmediatamente sin filtro", "Debe ser evaluada, confirmada y sometida a liderazgo legítimo", "Solo el profeta puede juzgarla", "Se toma como nueva doctrina"],
                    "correct": 1,
                    "explanation": "Toda palabra profética se evalúa: ¿edifica? ¿se cumple? ¿está alineada con las Escrituras?"
                },
                {
                    "q": "¿Qué NO es la profecía bíblica?",
                    "options": ["Edificación y consuelo", "Confirmación alineada a la Palabra", "Doctrina, manipulación, control o adivinación", "Dirección sometida a evaluación"],
                    "correct": 2,
                    "explanation": "El Módulo 1 delimita tajantemente que la profecía nunca reemplaza la Escritura ni legitima manipulación."
                }
            ]'::jsonb
        ) on conflict (course_id) do nothing;
    end if;

    if c_alin is not null then
        insert into public.course_quizzes (course_id, title, description, passing_score, questions)
        values (
            c_alin,
            'Evaluación: Protocolos de Alineación Apostólico-Profética',
            'Comprueba tu manejo de los 5 protocolos oficiales, señales de alerta y restauración.',
            75,
            '[
                {
                    "q": "Según el Protocolo 1 (Claridad de roles), ¿cómo se complementan apóstol y profeta?",
                    "options": ["Ambos compiten por la última palabra", "El apóstol tiene autoridad de gobierno y el profeta autoridad de revelación", "El profeta gobierna la iglesia local y el apóstol solo intercede", "No deben trabajar juntos"],
                    "correct": 1,
                    "explanation": "El apóstol decide, organiza y envía (gobierno); el profeta guía, confirma y advierte (revelación)."
                },
                {
                    "q": "¿Cómo se conforma el Equipo de Evaluación Profética del Protocolo 3?",
                    "options": ["Solo un profeta independiente", "2-3 profetas maduros + 1 apóstol", "Cualquier visitante en la reunión", "Una votación pública en redes sociales"],
                    "correct": 1,
                    "explanation": "El Protocolo 3 establece un equipo equilibrado de 2-3 profetas maduros y 1 apóstol antes de liberar profecías corporativas."
                },
                {
                    "q": "En la resolución de conflictos en escalada (Protocolo 5), ¿qué se hace en el Nivel 2 (conflicto persistente)?",
                    "options": ["Se forma un bando público en la iglesia", "Se rompe la relación inmediatamente sin hablar", "Interviene un tercer apóstol o conciliador neutral de otra red", "Se ignora el problema"],
                    "correct": 2,
                    "explanation": "Nivel 1: reunión privada; Nivel 2: mediación neutral externa; Nivel 3: separación ordenada solo si no hay reconciliación posible."
                },
                {
                    "q": "¿Cuál de estas es una señal de alerta temprana de desalineación?",
                    "options": ["Reuniones periódicas preventivas", "El profeta profetiza públicamente contra decisiones del apóstol sin consulta previa", "Acuerdo funcional escrito", "Evaluación humilde en equipo"],
                    "correct": 1,
                    "explanation": "Profetizar en público sin consulta o tomar decisiones unilaterales sin escuchar dirección profética son banderas tempranas."
                }
            ]'::jsonb
        ) on conflict (course_id) do nothing;
    end if;
end $$;
