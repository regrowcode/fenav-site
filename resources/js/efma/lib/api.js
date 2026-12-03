import { supabase, isSupabaseConfigured } from './supabase';
import { FALLBACK_SCHOOLS, FALLBACK_COURSES } from './curriculumFallback';

const DEMO_KEYS = {
    progress: 'efma_demo_progress',
    notes: 'efma_demo_notes',
    comments: 'efma_demo_comments',
    applications: 'efma_demo_applications',
    enrollments: 'efma_demo_enrollments',
    coursesOverride: 'efma_demo_courses_override',
};

function readLocal(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function writeLocal(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Ignorar errores de cuota
    }
}

/**
 * Obtiene escuelas, cursos y lecciones en una estructura unificada.
 */
export async function fetchCatalog() {
    if (!isSupabaseConfigured) {
        const override = readLocal(DEMO_KEYS.coursesOverride, null);
        const courses = override || FALLBACK_COURSES;
        return {
            schools: FALLBACK_SCHOOLS,
            courses,
            source: 'demo',
        };
    }

    const [schoolsRes, coursesRes, lessonsRes] = await Promise.all([
        supabase.from('schools').select('*').eq('is_published', true).order('order_index', { ascending: true }),
        supabase.from('courses').select('*').eq('is_published', true).order('order_index', { ascending: true }),
        supabase.from('lessons').select('*').order('order_index', { ascending: true }),
    ]);

    if (schoolsRes.error || coursesRes.error || lessonsRes.error) {
        console.warn('EFMA: Usando catálogo de respaldo por error al consultar Supabase.', {
            schoolsError: schoolsRes.error,
            coursesError: coursesRes.error,
            lessonsError: lessonsRes.error,
        });
        return {
            schools: FALLBACK_SCHOOLS,
            courses: FALLBACK_COURSES,
            source: 'fallback',
        };
    }

    const lessonsByCourse = {};
    for (const lesson of lessonsRes.data || []) {
        if (!lessonsByCourse[lesson.course_id]) {
            lessonsByCourse[lesson.course_id] = [];
        }
        lessonsByCourse[lesson.course_id].push(lesson);
    }

    const courses = (coursesRes.data || []).map((course) => ({
        ...course,
        lessons: lessonsByCourse[course.id] || [],
    }));

    return {
        schools: schoolsRes.data && schoolsRes.data.length > 0 ? schoolsRes.data : FALLBACK_SCHOOLS,
        courses: courses.length > 0 ? courses : FALLBACK_COURSES,
        source: 'supabase',
    };
}

/**
 * Obtiene inscripciones del usuario actual.
 */
export async function fetchUserEnrollments(userId) {
    if (!userId) return [];
    if (!isSupabaseConfigured) {
        return readLocal(DEMO_KEYS.enrollments, []).filter((e) => e.user_id === userId);
    }
    const { data, error } = await supabase
        .from('enrollments')
        .select('*')
        .eq('user_id', userId);
    if (error) return [];
    return data || [];
}

/**
 * Inscribe a un estudiante en una escuela de acceso abierto.
 */
export async function enrollOpenSchool(userId, schoolId) {
    if (!userId || !schoolId) return null;
    if (!isSupabaseConfigured) {
        const list = readLocal(DEMO_KEYS.enrollments, []);
        const existing = list.find((e) => e.user_id === userId && e.school_id === schoolId);
        if (existing) return existing;
        const created = {
            id: `enr-${Date.now()}`,
            user_id: userId,
            school_id: schoolId,
            status: 'active',
            certification_track: 'basico',
            enrolled_at: new Date().toISOString(),
        };
        writeLocal(DEMO_KEYS.enrollments, [...list, created]);
        return created;
    }

    const { data, error } = await supabase
        .from('enrollments')
        .upsert(
            { user_id: userId, school_id: schoolId, status: 'active' },
            { onConflict: 'user_id,school_id' }
        )
        .select()
        .single();
    if (error) throw error;
    return data;
}

/**
 * Obtiene el mapa de progreso por lección del usuario: { [lessonId]: { completed, updated_at } }
 */
export async function fetchUserProgress(userId) {
    if (!userId) return {};
    if (!isSupabaseConfigured) {
        const all = readLocal(DEMO_KEYS.progress, {});
        return all[userId] || {};
    }

    const { data, error } = await supabase
        .from('lesson_progress')
        .select('lesson_id, completed, completed_at, updated_at')
        .eq('user_id', userId);

    if (error) return {};
    const map = {};
    for (const row of data || []) {
        map[row.lesson_id] = row;
    }
    return map;
}

/**
 * Marca o desmarca una lección como completada.
 */
export async function toggleLessonComplete(userId, lessonId, completed) {
    if (!userId || !lessonId) return;
    const now = new Date().toISOString();

    if (!isSupabaseConfigured) {
        const all = readLocal(DEMO_KEYS.progress, {});
        const userMap = all[userId] || {};
        userMap[lessonId] = {
            lesson_id: lessonId,
            completed,
            completed_at: completed ? now : null,
            updated_at: now,
        };
        all[userId] = userMap;
        writeLocal(DEMO_KEYS.progress, all);
        return userMap[lessonId];
    }

    const { data, error } = await supabase
        .from('lesson_progress')
        .upsert(
            {
                user_id: userId,
                lesson_id: lessonId,
                completed,
                completed_at: completed ? now : null,
                updated_at: now,
            },
            { onConflict: 'user_id,lesson_id' }
        )
        .select()
        .single();

    if (error) throw error;
    return data;
}

/**
 * Notas personales del estudiante por lección.
 */
export async function fetchLessonNote(userId, lessonId) {
    if (!userId || !lessonId) return '';
    if (!isSupabaseConfigured) {
        const notes = readLocal(DEMO_KEYS.notes, {});
        return notes[`${userId}:${lessonId}`] || '';
    }

    const { data } = await supabase
        .from('lesson_notes')
        .select('content')
        .eq('user_id', userId)
        .eq('lesson_id', lessonId)
        .maybeSingle();

    return data?.content || '';
}

export async function saveLessonNote(userId, lessonId, content) {
    if (!userId || !lessonId) return;
    if (!isSupabaseConfigured) {
        const notes = readLocal(DEMO_KEYS.notes, {});
        notes[`${userId}:${lessonId}`] = content;
        writeLocal(DEMO_KEYS.notes, notes);
        return;
    }

    const { error } = await supabase.from('lesson_notes').upsert(
        {
            user_id: userId,
            lesson_id: lessonId,
            content,
            updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
    );
    if (error) throw error;
}

/**
 * Comentarios de comunidad por lección.
 */
export async function fetchLessonComments(lessonId) {
    if (!lessonId) return [];
    if (!isSupabaseConfigured) {
        const comments = readLocal(DEMO_KEYS.comments, []);
        return comments.filter((c) => c.lesson_id === lessonId);
    }

    const { data, error } = await supabase
        .from('lesson_comments')
        .select('id, content, created_at, user_id, profiles(full_name, church_name, country, role)')
        .eq('lesson_id', lessonId)
        .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
}

export async function postLessonComment(userId, lessonId, content, authorMeta = {}) {
    if (!userId || !lessonId || !content.trim()) return null;
    if (!isSupabaseConfigured) {
        const comments = readLocal(DEMO_KEYS.comments, []);
        const item = {
            id: `cmt-${Date.now()}`,
            lesson_id: lessonId,
            user_id: userId,
            content: content.trim(),
            created_at: new Date().toISOString(),
            profiles: {
                full_name: authorMeta.full_name || 'Estudiante EFMA',
                church_name: authorMeta.church_name || 'Iglesia Local',
                country: authorMeta.country || 'Venezuela',
                role: authorMeta.role || 'student',
            },
        };
        writeLocal(DEMO_KEYS.comments, [item, ...comments]);
        return item;
    }

    const { data, error } = await supabase
        .from('lesson_comments')
        .insert({
            user_id: userId,
            lesson_id: lessonId,
            content: content.trim(),
        })
        .select('id, content, created_at, user_id, profiles(full_name, church_name, country, role)')
        .single();

    if (error) throw error;
    return data;
}

/**
 * Postulaciones (Estudiante y Panel Mentor/Admin)
 */
export async function submitApplication(payload) {
    if (!isSupabaseConfigured) {
        const list = readLocal(DEMO_KEYS.applications, []);
        const item = {
            ...payload,
            id: `app-${Date.now()}`,
            status: 'pending',
            references_verified: false,
            interview_completed: false,
            mentor_notes: '',
            decision_notes: '',
            created_at: new Date().toISOString(),
        };
        writeLocal(DEMO_KEYS.applications, [item, ...list]);
        return item;
    }

    const { data, error } = await supabase
        .from('applications')
        .insert(payload)
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function fetchUserApplications(userId) {
    if (!userId) return [];
    if (!isSupabaseConfigured) {
        return readLocal(DEMO_KEYS.applications, []).filter((a) => a.user_id === userId);
    }

    const { data, error } = await supabase
        .from('applications')
        .select('*, schools(title, slug)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
    if (error) return [];
    return data || [];
}

export async function fetchAllApplications() {
    if (!isSupabaseConfigured) {
        return readLocal(DEMO_KEYS.applications, []);
    }

    const { data, error } = await supabase
        .from('applications')
        .select('*, schools(title, slug)')
        .order('created_at', { ascending: false });
    if (error) return [];
    return data || [];
}

export async function updateApplicationDecision(applicationId, updates, evaluatorId) {
    if (!isSupabaseConfigured) {
        const list = readLocal(DEMO_KEYS.applications, []);
        let targetApp = null;
        const next = list.map((app) => {
            if (app.id === applicationId) {
                targetApp = {
                    ...app,
                    ...updates,
                    evaluated_by: evaluatorId,
                    evaluated_at: new Date().toISOString(),
                };
                return targetApp;
            }
            return app;
        });
        writeLocal(DEMO_KEYS.applications, next);

        // Simular trigger de inscripción automática en modo demo
        if (targetApp && ['approved', 'conditional', 'basic_level'].includes(updates.status)) {
            const enrollments = readLocal(DEMO_KEYS.enrollments, []);
            const exists = enrollments.some(
                (e) => e.user_id === targetApp.user_id && e.school_id === targetApp.school_id
            );
            if (!exists) {
                enrollments.push({
                    id: `enr-${Date.now()}`,
                    user_id: targetApp.user_id,
                    school_id: targetApp.school_id,
                    status: updates.status === 'approved' ? 'active' : updates.status,
                    certification_track: updates.status === 'approved' ? 'intermedio' : 'basico',
                    enrolled_at: new Date().toISOString(),
                });
                writeLocal(DEMO_KEYS.enrollments, enrollments);
            }
        }
        return targetApp;
    }

    const { data, error } = await supabase
        .from('applications')
        .update({
            ...updates,
            evaluated_by: evaluatorId,
            evaluated_at: new Date().toISOString(),
        })
        .eq('id', applicationId)
        .select()
        .single();
    if (error) throw error;
    return data;
}

/**
 * Gestión de Lecciones desde el Panel Admin/Mentor (pegar YouTube/Vimeo/Bunny y PDF)
 */
export async function updateLessonMedia(lessonId, updates) {
    if (!isSupabaseConfigured) {
        const courses = readLocal(DEMO_KEYS.coursesOverride, FALLBACK_COURSES);
        const updated = courses.map((course) => ({
            ...course,
            lessons: (course.lessons || []).map((l) =>
                l.id === lessonId ? { ...l, ...updates } : l
            ),
        }));
        writeLocal(DEMO_KEYS.coursesOverride, updated);
        return true;
    }

    const { error } = await supabase
        .from('lessons')
        .update(updates)
        .eq('id', lessonId);
    if (error) throw error;
    return true;
}

/**
 * Verificación pública de certificados por código único
 */
export async function verifyCertificateCode(code) {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return null;

    if (!isSupabaseConfigured) {
        if (clean === 'EFMA-2026-DEMO') {
            return {
                verification_code: 'EFMA-2026-DEMO',
                recipient_name: 'Pastor Ejemplo FENAV',
                title: 'Escuela de Formación Apostólica (E.F.M.A)',
                certification_level: 'Nivel 2: Ministerio Supervisado',
                issued_at: '2026-06-15T12:00:00Z',
            };
        }
        return null;
    }

    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('verification_code', clean)
        .maybeSingle();

    if (error) return null;
    return data;
}
