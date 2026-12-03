-- ============================================================================
-- EFMA — Datos Semilla Iniciales (Pensum Oficial Completo del Documento Base)
-- Ejecutar después de 001_efma_schema.sql en el SQL Editor de Supabase
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. IGLESIAS AFILIADAS INICIALES (FENAV)
-- ----------------------------------------------------------------------------
insert into public.churches (name, pastor_name, country, state_city, affiliation_type, invite_code, seat_limit)
values
    ('Iglesia Apostólica Monte Sión', 'Pr. Jean Carlos Cuicas & Pra. Lennis de Cuicas', 'Venezuela', 'Barquisimeto, Lara', 'afiliada', 'FENAV-MONTESION', 50),
    ('Casa Paternal por Amor a Sión', 'Pra. Glorisay Amaro Ocanto', 'Venezuela', 'Cabudare, Lara', 'afiliada', 'FENAV-CASAPATERNAL', 40),
    ('Ministerio Internacional Remanente Fiel', 'Pr. Daniel Oropeza', 'Venezuela', 'Barquisimeto, Lara', 'afiliada', 'FENAV-REMANENTE', 40),
    ('Iglesia Templo del Espíritu Santo', 'Pr. Yorlan Montes', 'Venezuela', 'Barquisimeto, Lara', 'hija', 'FENAV-TEMPLOES', 30),
    ('Red de Iglesias FENAV LATAM', 'Junta Directiva EFMA', 'Latinoamérica', 'Regional Online', 'afiliada', 'EFMA-LATAM2026', 200)
on conflict (invite_code) do nothing;

-- ----------------------------------------------------------------------------
-- 2. ESCUELAS / RUTAS DE APRENDIZAJE
-- ----------------------------------------------------------------------------
with inserted_schools as (
    insert into public.schools (
        slug, title, subtitle, description, philosophy,
        duration_label, modality_label, access_mode, badge_color,
        graduate_profile, principles, order_index, is_published
    )
    values
    (
        'fundamentos-ministeriales',
        'Ruta de Fundamentos Ministeriales',
        'Acceso abierto para iglesias y nuevos líderes en Venezuela y LATAM',
        'Comienza tu formación ministerial desde cero con bases bíblicas sólidas, carácter cristiano, servicio en la iglesia local y vida devocional práctica.',
        'Preparar el terreno del corazón y los fundamentos de servicio antes de asumir responsabilidades de gobierno apostólico o ministerio profético.',
        '4 a 8 semanas',
        '100% Online • A tu ritmo',
        'open',
        'emerald',
        '["Establecer disciplinas espirituales consistentes", "Servir con fidelidad y sujeción en la iglesia local", "Comprender el diseño bíblico del ministerio quíntuple", "Liderar grupos pequeños y discipulado básico"]'::jsonb,
        '["Todo ministerio nace de la intimidad con Cristo", "La fidelidad en lo poco precede la autoridad en lo mucho", "Servimos para edificar la Iglesia local"]'::jsonb,
        1,
        true
    ),
    (
        'escuela-apostolica',
        'Escuela de Formación Apostólica (E.F.M.A)',
        'Formación de padres espirituales, gobierno eclesiástico y visión territorial',
        'No es un seminario tradicional: forma líderes con capacidad de fundar, gobernar, multiplicar e influir en esferas de la sociedad en el contexto venezolano y latinoamericano.',
        'Combina teología práctica, mentoría vivencial (aprender haciendo), contextualización a la realidad venezolana (crisis, migración, recursos limitados) y formación en gobierno y administración.',
        '9 a 12 meses (Piloto: 3 meses)',
        'Híbrida: Online + Mentoría y Prácticas',
        'application_required',
        'gold',
        '["Diseñar una visión territorial con objetivos claros y alcanzables", "Levantar y organizar equipos de liderazgo con funciones definidas", "Administrar recursos con transparencia y sostenibilidad", "Plantar o fortalecer obras eclesiales en contextos de crisis", "Influir en al menos una esfera de la sociedad con proyectos concretos", "Multiplicar su ministerio formando a otros líderes"]'::jsonb,
        '["Formar padres espirituales, no jefes", "Enseñar a multiplicar, no acumular", "Desarrollar visión territorial, no solo congregacional", "Preparar líderes para esferas de influencia (gobierno, educación, economía, artes)"]'::jsonb,
        2,
        true
    ),
    (
        'escuela-profetica',
        'Escuela Profética: Carácter y Protocolos',
        'Voces confiables, sometidas y útiles para la edificación de la iglesia',
        'No busca producir profetas de espectáculo, sino formar voces con carácter probado, protocolos claros de evaluación y cobertura legítima. Un don sin carácter destruye; carácter sin don es estéril.',
        'Énfasis absoluto en el carácter antes que en el don. Incluye sesiones prácticas supervisadas, portafolio de profecías evaluadas y certificación progresiva por niveles (Básico, Intermedio y Avanzado).',
        '6 a 9 meses (Piloto: 3 meses)',
        'Grupos supervisados + Seguimiento Online',
        'application_required',
        'violet',
        '["Operar con carácter estable, humildad y sometimiento a cobertura legítima", "Discernir y clasificar visiones, sueños y palabras con rigor bíblico", "Aplicar protocolos de registro y evaluación de profecías", "Ministrar en tiempos de crisis sin generar miedo ni especulación", "Acompañar estratégicamente al gobierno apostólico sin competencia"]'::jsonb,
        '["El profeta es un siervo, no una estrella", "La profecía es para edificar, exhortar y consolar (1 Corintios 14:3)", "Toda revelación debe ser evaluada, confirmada y sometida", "El profeta genuino apunta a revelar a Cristo, no a sí mismo"]'::jsonb,
        3,
        true
    ),
    (
        'alineacion-y-conflictos',
        'Alineación Apostólico-Profética y Protocolos',
        'Prevención, manejo de conflictos y restauración en el ministerio quíntuple',
        'Cuando apóstoles y profetas funcionan en alianza, crean el fundamento sólido sobre el cual evangelistas, pastores y maestros operan con orden, propósito y fruto duradero.',
        'Programa práctico transversal con los 5 protocolos oficiales de alineación, señales de alerta temprana, modelo de restauración en 5 pasos y estudio de caso real venezolano.',
        '2 a 4 semanas',
        '100% Online • Acceso Abierto',
        'open',
        'sky',
        '["Establecer acuerdos funcionales claros entre apóstoles y profetas", "Implementar equipos de evaluación profética en la red local", "Detectar señales de alerta temprana antes de una división", "Aplicar la ruta de escalamiento y restauración con madurez"]'::jsonb,
        '["El apóstol tiene autoridad de gobierno; el profeta autoridad de revelación", "Ninguna profecía corporativa se libera sin evaluación", "La unidad y la humildad protegen el cuerpo de Cristo"]'::jsonb,
        4,
        true
    )
    on conflict (slug) do update set
        title = excluded.title,
        subtitle = excluded.subtitle,
        description = excluded.description,
        philosophy = excluded.philosophy,
        graduate_profile = excluded.graduate_profile,
        principles = excluded.principles
    returning id, slug
)
select count(*) from inserted_schools;

-- ----------------------------------------------------------------------------
-- 3. CURSOS (MÓDULOS) Y LECCIONES COMPLETAS
-- ----------------------------------------------------------------------------
do $$
declare
    s_fund uuid;
    s_apos uuid;
    s_prof uuid;
    s_alin uuid;
    c_id uuid;
begin
    select id into s_fund from public.schools where slug = 'fundamentos-ministeriales';
    select id into s_apos from public.schools where slug = 'escuela-apostolica';
    select id into s_prof from public.schools where slug = 'escuela-profetica';
    select id into s_alin from public.schools where slug = 'alineacion-y-conflictos';

    -- ===================== ESCUELA 1: FUNDAMENTOS (ABIERTA) =====================
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_fund, 'fundamentos-liderazgo-servicio', 1, 'Fundamentos del Ministerio y Liderazgo de Servicio', 'Bases del carácter cristiano, fidelidad en la iglesia local y introducción al ministerio quíntuple de Efesios 4.', 'Consejo Docente FENAV', 'basico', 75, 1)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'llamado-y-caracter', 'El llamado nace del carácter y el servicio', 'Cómo discernir tu vocación dentro del cuerpo de Cristo comenzando por la fidelidad cotidiana.', 'Autoevaluación de servicio en tu congregación local y compromisos devocionales.', 'Efesios 4:11-16; Marcos 10:43-45', 'youtube', '', 900, true, 1),
        (c_id, 'cobertura-y-sujecion', 'Cobertura espiritual vs. independencia solitaria', 'Por qué el diseño bíblico rechaza a los lobos solitarios y cómo honrar la autoridad legítima.', 'Mapa de relaciones de cobertura y rendición de cuentas en la iglesia local.', 'Hebreos 13:17; 1 Pedro 5:1-5', 'youtube', '', 1080, true, 2),
        (c_id, 'ministerio-quintuple-hoy', 'Introducción al Ministerio Quíntuple en Venezuela y LATAM', 'Visión panorámica de apóstoles, profetas, evangelistas, pastores y maestros trabajando en unidad.', 'Taller diagnóstico de dones y funciones en el equipo congregacional.', 'Efesios 4:11-13; 1 Corintios 12', 'youtube', '', 1200, true, 3)
    on conflict (course_id, slug) do nothing;

    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_fund, 'discipulado-y-vida-devocional', 2, 'Vida Devocional, Oración y Discipulado Práctico', 'Herramientas prácticas para cultivar intimidad con Dios y formar discípulos reproducibles en casa y en la iglesia.', 'Consejo Docente FENAV', 'basico', 80, 2)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'altar-personal', 'Construyendo un altar personal sostenible', 'Disciplinas de oración, lectura bíblica y ayuno en medio de jornadas laborales exigentes.', 'Plan devocional semanal realista de 30 minutos diarios.', 'Mateo 6:6; Salmos 63:1-4', 'youtube', '', 960, true, 1),
        (c_id, 'discipulado-reproducible', 'Cómo iniciar un grupo de discipulado en tu sector', 'Estructura sencilla para grupos en casas, acompañamiento y multiplicación sana.', 'Guía de reunión de 60 minutos lista para imprimir o compartir por WhatsApp.', '2 Timoteo 2:2; Mateo 28:19-20', 'youtube', '', 1140, true, 2)
    on conflict (course_id, slug) do nothing;

    -- ===================== ESCUELA 2: APOSTÓLICA (6 MÓDULOS) =====================
    -- Módulo 1
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_apos, 'apostolica-m1-identidad', 1, 'Módulo 1: Identidad Apostólica y Fundamentos Bíblicos', 'Estudio exegético del apóstol en el Nuevo Testamento, diferenciación de roles ministeriales y paternidad espiritual genuina.', 'Equipo Apostólico EFMA', 'intermedio', 120, 1)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'apostol-nuevo-testamento', 'El apóstol en el Nuevo Testamento', 'Análisis profundo del diseño apostólico a través de Pablo, Bernabé, Andrónico y Junias.', 'Estudio exegético de Efesios 4, 1 Corintios 12 y Romanos 16.', 'Efesios 4:11; 1 Corintios 12:28; Romanos 16:7', 'youtube', '', 1800, true, 1),
        (c_id, 'diferencias-roles', 'Diferencias entre apóstol, pastor, obispo y supervisor', 'Claridad funcional para evitar confusión de títulos y fortalecer el gobierno local y regional.', 'Taller de roles y funciones + Autodiagnóstico de perfil ministerial.', '1 Timoteo 3; Tito 1:5-9; Hechos 14:23', 'youtube', '', 1620, false, 2),
        (c_id, 'apostol-como-padre', 'El apóstol como padre espiritual', 'Dinámicas sobre filiación espiritual vs. control autoritario. Cómo levantar hijos espirituales y soltarlos a su destino.', 'Análisis de casos: paternidad que envía vs. liderazgo que retiene.', '1 Corintios 4:15; 1 Tesalonicenses 2:7-12', 'youtube', '', 1740, false, 3)
    on conflict (course_id, slug) do nothing;

    -- Módulo 2
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_apos, 'apostolica-m2-gobierno', 2, 'Módulo 2: Gobierno y Administración Eclesiástica', 'Modelos de gobierno apostólico, administración financiera transparente en contextos de crisis y gestión saludable de equipos.', 'Equipo Apostólico EFMA', 'intermedio', 135, 2)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'estructuras-gobierno', 'Estructuras de gobierno apostólico', 'Modelos de redes, apostolados regionales y gobierno plural: ventajas y desventajas en el contexto venezolano.', 'Diseño de organigrama funcional para una red local o iglesia madre.', 'Hechos 15:1-29; Éxodo 18:13-26', 'youtube', '', 1800, false, 1),
        (c_id, 'finanzas-en-crisis', 'Administración financiera en crisis', 'Cómo manejar finanzas eclesiásticas con escasez: transparencia, rendición de cuentas, generación de recursos internos y proyectos autosostenibles.', 'Plantilla práctica de presupuesto congregacional transparente y fondo de reserva.', '2 Corintios 8:20-21; Lucas 16:10-12', 'youtube', '', 1920, false, 2),
        (c_id, 'gestion-equipos-talento', 'Gestión de equipos y talento humano', 'Reclutamiento, formación, delegación efectiva, evaluación de líderes y manejo constructivo de conflictos internos.', 'Rúbrica de evaluación de equipo y protocolo de delegación por responsabilidades.', 'Hechos 6:1-7; 2 Timoteo 2:2', 'youtube', '', 1680, false, 3)
    on conflict (course_id, slug) do nothing;

    -- Módulo 3
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_apos, 'apostolica-m3-vision-territorial', 3, 'Módulo 3: Visión Territorial y Expansión', 'Estrategias de mapeo espiritual y sociológico, plantación práctica de iglesias y crecimiento en medio de migración y crisis.', 'Equipo Apostólico EFMA', 'intermedio', 130, 3)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'apostolado-regional', 'Apostolado regional y de ciudad', 'Cómo cubrir un territorio más allá de las paredes congregacionales mediante alianzas interdenominacionales.', 'Estrategia de mapeo espiritual y sociológico de tu municipio o ciudad.', 'Jeremías 29:7; Hechos 19:8-10', 'youtube', '', 1740, false, 1),
        (c_id, 'plantacion-iglesias', 'Plantación de iglesias y obras', 'Pasos prácticos: estudio de terreno, levantamiento de líderes locales, sostenibilidad y cronogramas realistas.', 'Lienzo de plan de plantación a 12 meses con hitos medibles.', 'Hechos 14:21-23; Romanos 15:20', 'youtube', '', 1860, false, 2),
        (c_id, 'expansion-en-crisis', 'Expansión en medio de la crisis', 'Cómo plantar y crecer en contextos de migración, pobreza e inseguridad. Casos prácticos venezolanos reales.', 'Estudio de 3 modelos venezolanos exitosos de iglesias resilientes.', 'Hechos 8:1-8; 2 Corintios 4:7-10', 'youtube', '', 1680, false, 3)
    on conflict (course_id, slug) do nothing;

    -- Módulo 4
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_apos, 'apostolica-m4-siete-esferas', 4, 'Módulo 4: Influencia en Esferas de la Sociedad', 'Cómo diseñar proyectos de impacto en educación, familia, economía y gobierno sin compromisos partidistas.', 'Equipo Apostólico EFMA', 'avanzado', 120, 4)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'apostol-siete-esferas', 'El apóstol y las siete esferas', 'Educación, familia, gobierno, economía, artes, medios y religión: diseño de proyectos de transformación concreta.', 'Taller: Formulación de un proyecto de impacto en una esfera de tu ciudad.', 'Mateo 5:13-16; Daniel 1:17-20', 'youtube', '', 1680, false, 1),
        (c_id, 'relacion-autoridades', 'Relación ética con autoridades', 'Ética, estrategia y protocolos para acceder a espacios de influencia pública sin compromisos políticos partidistas.', 'Código de conducta pastoral ante instituciones gubernamentales y comunitarias.', 'Romanos 13:1-7; 1 Timoteo 2:1-4', 'youtube', '', 1560, false, 2),
        (c_id, 'desarrollo-economico-iglesia', 'Desarrollo económico desde la iglesia', 'Cooperativas, empresas comunitarias, formación laboral y casos de éxito en sectores vulnerables.', 'Guía para lanzar escuelas de oficios y redes de emprendimiento congregacional.', 'Hechos 4:34-35; Proverbios 31:16-20', 'youtube', '', 1740, false, 3)
    on conflict (course_id, slug) do nothing;

    -- Módulo 5
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_apos, 'apostolica-m5-multiplicacion', 5, 'Módulo 5: Multiplicación y Relevo Generacional', 'Formación de líderes que forman líderes, identificación de jóvenes con perfil apostólico y planes saludables de sucesión.', 'Equipo Apostólico EFMA', 'avanzado', 115, 5)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'lideres-forman-lideres', 'Formación de líderes que forman líderes', 'Métodos de discipulado apostólico y currículos prácticos reproducibles.', 'Diseño de una ruta de entrenamiento interno para multiplicadores.', '2 Timoteo 2:2; Efesios 4:12', 'youtube', '', 1500, false, 1),
        (c_id, 'jovenes-perfil-apostolico', 'Identificación de jóvenes con perfil apostólico', 'Cómo detectar, atraer, formar y soltar a la nueva generación sin asfixiar su creatividad.', 'Indicadores tempranos de liderazgo emprendedor y mentoría generacional.', '1 Timoteo 4:12; Josué 1:1-9', 'youtube', '', 1560, false, 2),
        (c_id, 'sucesion-apostolica', 'Sucesión apostólica sin crisis', 'Planes de transición ordenados para entregar el ministerio preservando la unidad y el fruto.', 'Cronograma de transición ministerial y acuerdo de honor generacional.', 'Deuteronomio 31:7-8; 2 Reyes 2:9-15', 'youtube', '', 1620, false, 3)
    on conflict (course_id, slug) do nothing;

    -- Módulo 6
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_apos, 'apostolica-m6-sobrenatural', 6, 'Módulo 6: Sobrenatural y Señales Apostólicas', 'Teología práctica de milagros, sanidad, liberación, provisión sobrenatural y guerra espiritual territorial estratégica.', 'Equipo Apostólico EFMA', 'avanzado', 100, 6)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'milagros-senales-prodigios', 'Milagros, señales y prodigios', 'Teología práctica sobre cómo ministrar sanidad, liberación y provisión sobrenatural con orden y compasión.', 'Protocolo de ministración congregacional responsable y seguimiento pastoral.', '2 Corintios 12:12; Hechos 5:12-16', 'youtube', '', 1800, false, 1),
        (c_id, 'guerra-espiritual-territorial', 'Guerra espiritual territorial', 'Discernimiento de fortalezas y estrategias de oración e intercesión apostólica por ciudades y naciones.', 'Guía de jornadas de intercesión territorial alineadas al consejo pastoral.', 'Efesios 6:10-18; 2 Corintios 10:3-5', 'youtube', '', 1800, false, 2)
    on conflict (course_id, slug) do nothing;

    -- ===================== ESCUELA 3: PROFÉTICA (6 MÓDULOS) =====================
    -- Módulo 1
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_prof, 'profetica-m1-fundamentos', 1, 'Módulo 1: Fundamentos Bíblicos y Teológicos de la Profecía', 'Evolución del ministerio profético del AT al NT, orden en 1 Corintios 14 y límites claros de lo que la profecía NO es.', 'Equipo Profético EFMA', 'basico', 110, 1)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'profeta-at-nt', 'El profeta en el Antiguo y Nuevo Testamento', 'Estudio de Moisés, Samuel, Elías, Isaías, Agabo y las hijas de Felipe: evolución y propósito del ministerio profético.', 'Cuadro comparativo del oficio profético en ambos pactos.', 'Hechos 11:27-28; Hechos 21:8-11; 1 Samuel 3', 'youtube', '', 1680, true, 1),
        (c_id, 'proposito-profecia-iglesia', 'Propósito de la profecía en la iglesia', '1 Corintios 14: orden, edificación, exhortación, consolación y sujeción. Diferencia entre don de profecía y oficio de profeta.', 'Ejercicio de análisis de palabras proféticas según 1 Corintios 14:3.', '1 Corintios 14:1-40', 'youtube', '', 1620, false, 2),
        (c_id, 'limites-de-la-profecia', 'Límites de la profecía: lo que NO es', 'La profecía no es doctrina, no es manipulación, no es control personal ni adivinación.', 'Lista de verificación antibandera roja para proteger a las ovejas.', 'Deuteronomio 18:10-22; 1 Tesalonicenses 5:19-21', 'youtube', '', 1500, false, 3)
    on conflict (course_id, slug) do nothing;

    -- Módulo 2
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_prof, 'profetica-m2-caracter', 2, 'Módulo 2: Formación del Carácter Profético', 'El núcleo de la escuela: intimidad con Dios, fruto del Espíritu sobre dones, humildad, sometimiento y sanidad interior.', 'Equipo Profético EFMA', 'intermedio', 140, 2)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'vida-de-intimidad', 'La vida de intimidad', 'El profeta como amante de Dios antes que mensajero: cultivo de la vida devocional, oración, ayuno y silencio.', 'Diario de intimidad y escucha de 21 días.', 'Juan 15:4-7; Lucas 5:16', 'youtube', '', 1500, false, 1),
        (c_id, 'fruto-vs-dones', 'Fruto del Espíritu vs. dones sin carácter', 'Trabajo profundo en orgullo, independencia, emocionalidad inestable y necesidad de protagonismo.', 'Autoevaluación de carácter en 8 áreas con plan de acompañamiento.', 'Gálatas 5:22-23; Mateo 7:15-23', 'youtube', '', 1680, false, 2),
        (c_id, 'humildad-y-sometimiento', 'Humildad y sometimiento a liderazgo legítimo', 'La profecía no da autoridad; la autoridad espiritual se gana con carácter, servicio y lealtad.', 'Estudio de casos sobre corrección recibida con madurez.', '1 Corintios 14:32; Filipenses 2:3-8', 'youtube', '', 1560, false, 3),
        (c_id, 'sanidad-interior-profetas', 'Sanidad interior para profetas', 'Cómo identificar y restaurar heridas emocionales o rechazo que contaminan la percepción y la entrega profética.', 'Guía de restauración emocional con acompañamiento pastoral.', 'Salmos 147:3; Isaías 61:1-3', 'youtube', '', 1620, false, 4)
    on conflict (course_id, slug) do nothing;

    -- Módulo 3
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_prof, 'profetica-m3-desarrollo-don', 3, 'Módulo 3: Desarrollo del Don Profético', 'Discernimiento de visiones, sueños y palabras; profecía personal vs. corporativa; sentidos espirituales e intercesión estratégica.', 'Equipo Profético EFMA', 'intermedio', 140, 3)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'discernimiento-visiones-suenos', 'Discernimiento de visiones, sueños y palabras', 'Clasificación de tipos de revelación y principios bíblicos de interpretación y aplicación.', 'Matriz de 3 pasos: Revelación → Interpretación → Aplicación.', 'Joel 2:28; Números 12:6; Hebreos 5:14', 'youtube', '', 1680, false, 1),
        (c_id, 'profecia-personal-corporativa', 'Profecía personal y corporativa', 'Diferencias, protocolos y límites al profetizar a individuos, congregaciones locales y ciudades.', 'Reglas de oro para entregar palabras personales sin invadir decisiones críticas.', '1 Corintios 14:29-33', 'youtube', '', 1620, false, 2),
        (c_id, 'sentidos-espirituales', 'Desarrollo de los sentidos espirituales', 'Ejercicios prácticos de discernimiento en grupos pequeños bajo acompañamiento de mentores.', 'Guía de laboratorio profético en grupo de máximo 15–20 alumnos.', 'Hebreos 5:14; 1 Samuel 3:1-10', 'youtube', '', 1500, false, 3),
        (c_id, 'intercesion-profetica', 'Intercesión profética', 'Cómo la revelación alimenta la oración estratégica y la construcción de salas de intercesión saludables.', 'Diseño de una sesión de intercesión profética con registro escrito.', 'Ezequiel 22:30; Amos 3:7', 'youtube', '', 1560, false, 4)
    on conflict (course_id, slug) do nothing;

    -- Módulo 4
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_prof, 'profetica-m4-protocolos-etica', 4, 'Módulo 4: Protocolos, Evaluación y Ética Profética', 'Formatos de registro, equipos de evaluación, cómo manejar errores proféticos con humildad y ética financiera intachable.', 'Equipo Profético EFMA', 'avanzado', 145, 4)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'protocolos-ministerio', 'Protocolos para el ministerio profético', '¿Cuándo, cómo y ante quién profetizar? Formatos oficiales de registro y criterios de validación.', 'Plantilla descargable de registro de palabra profética para portafolio.', '1 Corintios 14:29; Habacuc 2:2', 'youtube', '', 1620, false, 1),
        (c_id, 'evaluacion-profecias', 'Evaluación de profecías en equipo', 'Cómo conformar equipos de evaluación usando las preguntas clave: ¿edifica? ¿se cumple? ¿está alineada con la Escritura?', 'Protocolo de reunión del equipo evaluador (2-3 profetas maduros + 1 apóstol).', '1 Tesalonicenses 5:20-21; 1 Juan 4:1', 'youtube', '', 1680, false, 2),
        (c_id, 'manejo-errores-profeticos', 'Manejo de errores proféticos', 'Protocolos de corrección, cómo retractarse públicamente si fue público, pedir perdón y restaurar confianza.', 'Simulación práctica de corrección y restauración ministerial.', 'Proverbios 28:13; Santiago 5:16', 'youtube', '', 1560, false, 3),
        (c_id, 'etica-financiera-profetica', 'Ética financiera: no comercialización del don', 'Límites absolutos contra la venta de profecías, manejo íntegro de ofrendas y transparencia.', 'Compromiso ético financiero del ministro EFMA.', 'Mateo 10:8; 2 Reyes 5:15-27; Hechos 8:18-20', 'youtube', '', 1500, false, 4)
    on conflict (course_id, slug) do nothing;

    -- Módulo 5
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_prof, 'profetica-m5-gobierno', 5, 'Módulo 5: Profecía y Gobierno Eclesiástico', 'Relación de apoyo profeta–apóstol, profetas de ciudad/nación y cómo profetizar en tiempos de crisis sin generar pánico.', 'Equipo Profético EFMA', 'avanzado', 120, 5)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'relacion-profeta-apostol', 'Relación profeta–apóstol', 'Cómo operan en alianza funcional: el profeta como apoyo estratégico de revelación, nunca como competencia de gobierno.', 'Acuerdo de alianza funcional entre liderazgo apostólico y profético.', 'Efesios 2:20; Esdras 5:1-2', 'youtube', '', 1680, false, 1),
        (c_id, 'profetas-ciudad-nacion', 'Profetas de ciudad y nación', 'Identificación, reconocimiento maduro y funciones dentro de redes apostólicas regionales.', 'Criterios de reconocimiento regional en FENAV.', 'Jeremías 1:5-10; Hechos 13:1-3', 'youtube', '', 1560, false, 2),
        (c_id, 'profecia-tiempos-crisis', 'Profecía en tiempos de crisis', 'Cómo traer dirección de Dios en incertidumbre política, social y económica sin caer en especulación ni miedo.', 'Análisis de comunicación profética responsable en Venezuela y LATAM.', 'Isaías 40:1-2; Jeremías 29:4-11', 'youtube', '', 1620, false, 3)
    on conflict (course_id, slug) do nothing;

    -- Módulo 6
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_prof, 'profetica-m6-practica-certificacion', 6, 'Módulo 6: Práctica Supervisada y Evaluación Final', 'Sesiones prácticas supervisadas, criterios de madurez para ministerio público y certificación por niveles.', 'Equipo Profético EFMA', 'avanzado', 110, 6)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'sesiones-supervisadas', 'Sesiones prácticas supervisadas', 'Cómo preparar y recibir retroalimentación inmediata de mentores durante la ministración observada.', 'Entrega del portafolio de profecías registradas con sus resultados y evaluación.', '1 Corintios 14:29', 'youtube', '', 1500, false, 1),
        (c_id, 'evaluacion-caracter-don', 'Evaluación integral de carácter y don', 'Criterios de madurez: por qué no todos los que manifiestan don son aprobados de inmediato para ministerio público.', 'Rúbrica final de madurez evaluada por pares y mentores.', '1 Timoteo 3:6-10', 'youtube', '', 1500, false, 2),
        (c_id, 'certificacion-niveles', 'Certificación por niveles EFMA', 'Ruta de acreditación: Nivel 1 Básico (desarrollo), Nivel 2 Intermedio (ministerio supervisado) y Nivel 3 Avanzado (reconocimiento en red).', 'Requisitos finales para la ceremonia de certificación y envío.', '2 Timoteo 2:15', 'youtube', '', 1320, false, 3)
    on conflict (course_id, slug) do nothing;

    -- ===================== ESCUELA 4: ALINEACIÓN Y CONFLICTOS (ABIERTA) =====================
    insert into public.courses (school_id, slug, module_number, title, description, instructor_name, level, estimated_minutes, order_index)
    values (s_alin, 'manejo-conflictos-apostolico-profetico', 1, 'Protocolos de Alineación entre Apóstoles y Profetas', 'Los 5 conflictos más comunes, 5 protocolos preventivos, señales de alerta temprana, modelo de restauración y caso práctico en Caracas.', 'Dirección Nacional FENAV', 'intermedio', 110, 1)
    on conflict (slug) do update set title = excluded.title returning id into c_id;

    insert into public.lessons (course_id, slug, title, summary, practical_content, biblical_refs, video_provider, video_id, duration_seconds, is_free_preview, order_index)
    values
        (c_id, 'tipos-conflictos-causas', '5 tipos de conflicto y sus causas raíz', 'Profeta sin cobertura, apóstol que no escucha, manipulación profética, competencia de ego y profecías no evaluadas.', 'Diagnóstico preventivo para equipos ministeriales y redes regionales.', 'Efesios 4:1-6; 1 Corintios 1:10', 'youtube', '', 1320, true, 1),
        (c_id, 'cinco-protocolos-alianza', 'Los 5 Protocolos para prevenir y resolver conflictos', 'Claridad de roles, alianza formalizada, equipo de evaluación, canales periódicos y resolución en 3 niveles de escalada.', 'Documento modelo de Acuerdo Funcional Apóstol-Profeta listo para firmar.', 'Mateo 18:15-17; Proverbios 15:22', 'youtube', '', 1560, true, 2),
        (c_id, 'senales-alerta-temprana', 'Señales de alerta temprana y prevención de cismas', 'Cómo identificar a tiempo profecías sin consulta, decisiones unilaterales, usurpación de autoridad y formación de bandos.', 'Semáforo de salud relacional para mesas directivas de red.', 'Tito 3:10; Gálatas 5:15', 'youtube', '', 1200, true, 3),
        (c_id, 'restauracion-y-caso-caracas', 'Modelo de restauración en 5 pasos y Caso Práctico (Caracas)', 'Camino de restauración tras una ruptura y aplicación real paso a paso en una red de iglesias en Caracas.', 'Taller de análisis del caso Caracas: mediación externa, acuerdo territorial y reconciliación pública.', 'Gálatas 6:1; 2 Corintios 5:18-19', 'youtube', '', 1440, true, 4)
    on conflict (course_id, slug) do nothing;
end $$;
