/**
 * Banco de exámenes de respaldo sincronizado con 003_efma_fase3.sql.
 * Permite que todos los módulos tengan evaluación interactiva incluso sin conexión o en vista previa.
 */

export const FALLBACK_QUIZZES_BY_SLUG = {
    'fundamentos-liderazgo-servicio': {
        title: 'Evaluación: Fundamentos del Ministerio y Liderazgo de Servicio',
        description: 'Confirma tu dominio de los principios de carácter, cobertura legítima y ministerio quíntuple.',
        passing_score: 70,
        questions: [
            {
                q: 'Según la filosofía de EFMA, ¿qué precede siempre a la autoridad espiritual legítima?',
                options: [
                    'Un título ministerial reconocido',
                    'El carácter probado y la fidelidad en el servicio',
                    'El tamaño de la congregación',
                    'El don sobrenatural sin supervisión',
                ],
                correct: 1,
                explanation: 'En el diseño bíblico y en EFMA, el carácter y el servicio fiel preceden la autoridad; un don sin carácter destruye.',
            },
            {
                q: '¿Cuál es la postura bíblica frente al ministerio independiente o de "lobo solitario"?',
                options: [
                    'Es recomendable para evitar conflictos',
                    'Solo aplica a pastores jóvenes',
                    'Contradice el diseño del Cuerpo de Cristo que exige cobertura y rendición de cuentas',
                    'Depende de la denominación',
                ],
                correct: 2,
                explanation: 'Hebreos 13:17 y 1 Pedro 5 establecen que todo ministro opera bajo cobertura y sujeción saludable.',
            },
            {
                q: '¿Cuál es el propósito principal del ministerio quíntuple en Efesios 4:11-13?',
                options: [
                    'Centralizar toda la obra en una persona',
                    'Perfeccionar a los santos para la obra del ministerio y edificar el cuerpo',
                    'Competir entre dones',
                    'Sustituir a la iglesia local',
                ],
                correct: 1,
                explanation: 'Efesios 4:12 enseña que el propósito es equipar a los santos y edificar el cuerpo de Cristo hasta la madurez.',
            },
            {
                q: '¿Cuál de estos es un principio rector de EFMA para Venezuela y Latinoamérica?',
                options: [
                    'Acumular seguidores en una sola sede',
                    'Formar padres espirituales que multiplican, no jefes controladores',
                    'Copiar modelos extranjeros sin contexto',
                    'Evitar la administración financiera',
                ],
                correct: 1,
                explanation: 'EFMA forma padres espirituales que multiplican líderes y contextualizan el ministerio a la realidad local.',
            },
        ],
    },
    'apostolica-m1-identidad': {
        title: 'Evaluación Módulo 1: Identidad Apostólica y Fundamentos Bíblicos',
        description: 'Valida tu comprensión exegética del apóstol en el NT, roles y paternidad espiritual.',
        passing_score: 75,
        questions: [
            {
                q: '¿Cómo describe EFMA la diferencia entre un apóstol como padre espiritual y un jefe controlador?',
                options: [
                    'El padre espiritual levanta hijos y los suelta a su destino; el controlador retiene',
                    'No existe diferencia práctica',
                    'El apóstol nunca delega decisiones',
                    'El padre espiritual evita corregir',
                ],
                correct: 0,
                explanation: 'La paternidad apostólica genuina (1 Corintios 4:15) celebra cuando los hijos formados crecen y son enviados.',
            },
            {
                q: '¿Qué distingue la visión apostólica frente a una visión meramente congregacional?',
                options: [
                    'Solo predicar en eventos grandes',
                    'Desarrollar visión territorial y de esferas de influencia (educación, economía, familia, gobierno)',
                    'Desvincularse de la iglesia local',
                    'Reemplazar a los pastores locales',
                ],
                correct: 1,
                explanation: 'La Escuela Apostólica forma líderes con visión territorial capaces de impactar ciudades y esferas de la sociedad.',
            },
            {
                q: '¿Qué figuras del Nuevo Testamento se estudian en el Módulo 1 como referentes apostólicos?',
                options: [
                    'Solo los doce discípulos originales',
                    'Pablo, Bernabé, Andrónico y Junias',
                    'Únicamente Timoteo y Tito',
                    'Solo líderes del Antiguo Testamento',
                ],
                correct: 1,
                explanation: 'El estudio exegético de Efesios 4, 1 Corintios 12 y Romanos 16 analiza a Pablo, Bernabé, Andrónico y Junias.',
            },
            {
                q: '¿Cuál es la actitud correcta del líder apostólico cuando alguien a quien formó lo supera en alcance?',
                options: [
                    'Limitar su ministerio para mantener jerarquía',
                    'Celebrar su fruto con espíritu de padre',
                    'Pedirle que cambie de ciudad',
                    'Competir por protagonismo',
                ],
                correct: 1,
                explanation: 'El espíritu de padre se verifica en el gozo genuino por el crecimiento y la multiplicación de sus hijos espirituales.',
            },
        ],
    },
    'profetica-m1-fundamentos': {
        title: 'Evaluación Módulo 1: Fundamentos Bíblicos de la Profecía',
        description: 'Verifica tu dominio de 1 Corintios 14, carácter profético y límites bíblicos.',
        passing_score: 75,
        questions: [
            {
                q: 'Según 1 Corintios 14:3, ¿cuál es el propósito central de la profecía en la iglesia?',
                options: [
                    'Controlar decisiones personales y financieras',
                    'Edificar, exhortar y consolar',
                    'Adivinar el futuro por espectáculo',
                    'Demostrar superioridad espiritual',
                ],
                correct: 1,
                explanation: '1 Corintios 14:3 establece claramente que quien profetiza habla para edificación, exhortación y consolación.',
            },
            {
                q: '¿Cuál es el énfasis principal de la Escuela Profética de EFMA?',
                options: [
                    'El carisma en plataforma',
                    'El carácter probado antes que el don',
                    'La cantidad de visiones diarias',
                    'La independencia de cualquier cobertura',
                ],
                correct: 1,
                explanation: 'El principio rector de EFMA enseña que un don sin carácter destruye, y el profeta es un siervo, no una estrella.',
            },
            {
                q: '¿Qué debe ocurrir con toda revelación o palabra profética corporativa según los protocolos de EFMA?',
                options: [
                    'Debe publicarse inmediatamente sin filtro',
                    'Debe ser evaluada, confirmada y sometida a liderazgo legítimo',
                    'Solo el profeta puede juzgarla',
                    'Se toma como nueva doctrina',
                ],
                correct: 1,
                explanation: 'Toda palabra profética se evalúa: ¿edifica? ¿se cumple? ¿está alineada con las Escrituras?',
            },
            {
                q: '¿Qué NO es la profecía bíblica?',
                options: [
                    'Edificación y consuelo',
                    'Confirmación alineada a la Palabra',
                    'Doctrina, manipulación, control o adivinación',
                    'Dirección sometida a evaluación',
                ],
                correct: 2,
                explanation: 'El Módulo 1 delimita tajantemente que la profecía nunca reemplaza la Escritura ni legitima manipulación.',
            },
        ],
    },
    'manejo-conflictos-apostolico-profetico': {
        title: 'Evaluación: Protocolos de Alineación Apostólico-Profética',
        description: 'Comprueba tu manejo de los 5 protocolos oficiales, señales de alerta y restauración.',
        passing_score: 75,
        questions: [
            {
                q: 'Según el Protocolo 1 (Claridad de roles), ¿cómo se complementan apóstol y profeta?',
                options: [
                    'Ambos compiten por la última palabra',
                    'El apóstol tiene autoridad de gobierno y el profeta autoridad de revelación',
                    'El profeta gobierna la iglesia local y el apóstol solo intercede',
                    'No deben trabajar juntos',
                ],
                correct: 1,
                explanation: 'El apóstol decide, organiza y envía (gobierno); el profeta guía, confirma y advierte (revelación).',
            },
            {
                q: '¿Cómo se conforma el Equipo de Evaluación Profética del Protocolo 3?',
                options: [
                    'Solo un profeta independiente',
                    '2-3 profetas maduros + 1 apóstol',
                    'Cualquier visitante en la reunión',
                    'Una votación pública en redes sociales',
                ],
                correct: 1,
                explanation: 'El Protocolo 3 establece un equipo equilibrado de 2-3 profetas maduros y 1 apóstol antes de liberar profecías corporativas.',
            },
            {
                q: 'En la resolución de conflictos en escalada (Protocolo 5), ¿qué se hace en el Nivel 2 (conflicto persistente)?',
                options: [
                    'Se forma un bando público en la iglesia',
                    'Se rompe la relación inmediatamente sin hablar',
                    'Interviene un tercer apóstol o conciliador neutral de otra red',
                    'Se ignora el problema',
                ],
                correct: 2,
                explanation: 'Nivel 1: reunión privada; Nivel 2: mediación neutral externa; Nivel 3: separación ordenada solo si no hay reconciliación posible.',
            },
            {
                q: '¿Cuál de estas es una señal de alerta temprana de desalineación?',
                options: [
                    'Reuniones periódicas preventivas',
                    'El profeta profetiza públicamente contra decisiones del apóstol sin consulta previa',
                    'Acuerdo funcional escrito',
                    'Evaluación humilde en equipo',
                ],
                correct: 1,
                explanation: 'Profetizar en público sin consulta o tomar decisiones unilaterales sin escuchar dirección profética son banderas tempranas.',
            },
        ],
    },
};

/**
 * Genera una evaluación práctica estándar para cualquier otro módulo que aún no tenga preguntas personalizadas en BD.
 */
export function buildDefaultModuleQuiz(course) {
    return {
        title: `Evaluación de Aprobación: ${course.title}`,
        description: 'Valida la comprensión práctica de los principios estudiados en este módulo para obtener tu acreditación EFMA.',
        passing_score: 70,
        questions: [
            {
                q: `¿Cuál es el objetivo principal del enfoque práctico en "${course.title}"?`,
                options: [
                    'Memorizar teoría sin aplicación congregacional',
                    'Formar líderes con carácter, orden bíblico y fruto verificable en su iglesia y ciudad',
                    'Operar de manera aislada sin mentores',
                    'Reemplazar las Escrituras con técnicas administrativas',
                ],
                correct: 1,
                explanation: 'Todo módulo de EFMA une sana doctrina, carácter probado y aplicación práctica en la iglesia local y territorio.',
            },
            {
                q: 'En el modelo pedagógico de EFMA adaptado a Venezuela y Latinoamérica, ¿cómo se consolida lo aprendido en cada módulo?',
                options: [
                    'Solo viendo el video una vez',
                    'Aplicando el taller práctico, rindiendo cuentas a un mentor y formando a otros',
                    'Evitando trabajar en equipo',
                    'Esperando condiciones económicas perfectas antes de servir',
                ],
                correct: 1,
                explanation: 'EFMA se basa en mentoría vivencial ("aprender haciendo") y multiplicación sostenible incluso en contextos de crisis.',
            },
            {
                q: '¿Qué requisito transversal protege la integridad ministerial en todos los módulos de EFMA?',
                options: [
                    'El protagonismo individual',
                    'La humildad, transparencia financiera y sometimiento a cobertura legítima',
                    'La independencia absoluta',
                    'Evitar la evaluación por pares',
                ],
                correct: 1,
                explanation: 'La humildad, la rendición de cuentas y la transparencia son pilares innegociables de FENAV y EFMA.',
            },
        ],
    };
}
