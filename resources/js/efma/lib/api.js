import { supabase, isSupabaseConfigured } from './supabase';
import { FALLBACK_SCHOOLS, FALLBACK_COURSES } from './curriculumFallback';
import { FALLBACK_QUIZZES_BY_SLUG, buildDefaultModuleQuiz } from './quizFallback';
import { saveCatalogOffline, loadCatalogOffline } from './offlineCache';

const DEMO_KEYS = {
    progress: 'efma_demo_progress',
    notes: 'efma_demo_notes',
    comments: 'efma_demo_comments',
    applications: 'efma_demo_applications',
    enrollments: 'efma_demo_enrollments',
    coursesOverride: 'efma_demo_courses_override',
    churches: 'efma_demo_churches',
    churchMemberships: 'efma_demo_church_memberships',
    submissions: 'efma_demo_submissions',
    payments: 'efma_demo_payments',
    certificates: 'efma_demo_certificates',
};

const DEFAULT_DEMO_CHURCHES = [
    {
        id: 'ch-monte-sion',
        name: 'Iglesia Apostólica Monte Sión',
        pastor_name: 'Pr. Jean Carlos Cuicas & Pra. Lennis de Cuicas',
        country: 'Venezuela',
        state_city: 'Barquisimeto, Lara',
        affiliation_type: 'afiliada',
        invite_code: 'FENAV-MONTESION',
        seat_limit: 50,
        is_active: true,
    },
    {
        id: 'ch-latam',
        name: 'Red de Iglesias FENAV LATAM',
        pastor_name: 'Junta Directiva EFMA',
        country: 'Latinoamérica',
        state_city: 'Regional Online',
        affiliation_type: 'afiliada',
        invite_code: 'EFMA-LATAM2026',
        seat_limit: 200,
        is_active: true,
    },
];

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
        const offline = loadCatalogOffline();
        if (offline?.schools?.length && offline?.courses?.length) {
            return {
                schools: offline.schools,
                courses: offline.courses,
                source: 'offline-cache',
            };
        }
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

    const finalSchools = schoolsRes.data && schoolsRes.data.length > 0 ? schoolsRes.data : FALLBACK_SCHOOLS;
    const finalCourses = courses.length > 0 ? courses : FALLBACK_COURSES;
    saveCatalogOffline(finalSchools, finalCourses);

    return {
        schools: finalSchools,
        courses: finalCourses,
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
 * Gestión de Lecciones desde el Panel Admin/Mentor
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

// ============================================================================
// FASE 2: PORTAL DE IGLESIAS (Platzi para Iglesias)
// ============================================================================

export async function fetchUserChurches(userId) {
    if (!userId) return [];
    if (!isSupabaseConfigured) {
        const churches = readLocal(DEMO_KEYS.churches, DEFAULT_DEMO_CHURCHES);
        const memberships = readLocal(DEMO_KEYS.churchMemberships, []).filter(
            (m) => m.user_id === userId && m.status === 'active'
        );
        return memberships
            .map((m) => ({
                ...m,
                churches: churches.find((c) => c.id === m.church_id) || null,
            }))
            .filter((m) => m.churches);
    }

    const { data, error } = await supabase
        .from('church_memberships')
        .select('*, churches(*)')
        .eq('user_id', userId)
        .eq('status', 'active');
    if (error) return [];
    return data || [];
}

export async function joinChurchByCode(inviteCode, userId) {
    const clean = (inviteCode || '').trim().toUpperCase();
    if (!clean) throw new Error('Ingresa un código de invitación válido.');

    if (!isSupabaseConfigured) {
        const churches = readLocal(DEMO_KEYS.churches, DEFAULT_DEMO_CHURCHES);
        const found = churches.find((c) => c.invite_code.toUpperCase() === clean);
        if (!found) throw new Error('Código no encontrado. Prueba con FENAV-MONTESION o EFMA-LATAM2026.');
        const memberships = readLocal(DEMO_KEYS.churchMemberships, []);
        const exists = memberships.some((m) => m.church_id === found.id && m.user_id === userId);
        if (!exists) {
            memberships.push({
                id: `cm-${Date.now()}`,
                church_id: found.id,
                user_id: userId,
                role_in_church: 'member',
                status: 'active',
                joined_at: new Date().toISOString(),
            });
            writeLocal(DEMO_KEYS.churchMemberships, memberships);
        }
        return { church_id: found.id, church_name: found.name, invite_code: found.invite_code };
    }

    const { data, error } = await supabase.rpc('join_church_by_code', {
        p_invite_code: clean,
    });
    if (error) throw error;
    return data;
}

export async function registerChurch(payload, userId) {
    if (!isSupabaseConfigured) {
        const churches = readLocal(DEMO_KEYS.churches, DEFAULT_DEMO_CHURCHES);
        const code =
            'EFMA-' +
            payload.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) +
            '-' +
            Math.floor(100 + Math.random() * 899);
        const created = {
            id: `ch-${Date.now()}`,
            ...payload,
            invite_code: code,
            seat_limit: 25,
            is_active: true,
            created_by: userId,
        };
        writeLocal(DEMO_KEYS.churches, [created, ...churches]);
        const memberships = readLocal(DEMO_KEYS.churchMemberships, []);
        memberships.push({
            id: `cm-${Date.now()}`,
            church_id: created.id,
            user_id: userId,
            role_in_church: 'pastor_admin',
            status: 'active',
            joined_at: new Date().toISOString(),
        });
        writeLocal(DEMO_KEYS.churchMemberships, memberships);
        return created;
    }

    const { data, error } = await supabase.rpc('create_church_with_admin', {
        p_name: payload.name,
        p_pastor_name: payload.pastor_name,
        p_country: payload.country || 'Venezuela',
        p_state_city: payload.state_city || '',
        p_affiliation_type: payload.affiliation_type || 'externa',
    });
    if (error) throw error;
    return data;
}

export async function fetchChurchTeamProgress(churchId) {
    if (!churchId) return [];
    if (!isSupabaseConfigured) {
        const memberships = readLocal(DEMO_KEYS.churchMemberships, []).filter(
            (m) => m.church_id === churchId && m.status === 'active'
        );
        const allProgress = readLocal(DEMO_KEYS.progress, {});
        return memberships.map((m, i) => {
            const uProg = allProgress[m.user_id] || {};
            const completed = Object.values(uProg).filter((x) => x.completed).length;
            return {
                user_id: m.user_id,
                full_name: i === 0 ? 'Tú (Líder conectado)' : `Líder Congregacional #${i + 1}`,
                email: 'miembro@iglesia.org',
                ministry_role: m.role_in_church === 'pastor_admin' ? 'Pastor Titular' : 'Líder',
                role_in_church: m.role_in_church,
                joined_at: m.joined_at,
                completed_lessons: completed,
            };
        });
    }

    const { data, error } = await supabase.rpc('get_church_team_progress', {
        p_church_id: churchId,
    });
    if (error) return [];
    return data || [];
}

// ============================================================================
// FASE 2: PRÁCTICAS, PROYECTOS TERRITORIALES Y PORTAFOLIO PROFÉTICO
// ============================================================================

export async function uploadPortfolioFile(userId, file) {
    if (!file) return '';
    if (!isSupabaseConfigured) {
        return `https://ejemplo.local/archivo/${encodeURIComponent(file.name)}`;
    }
    const ext = file.name.split('.').pop();
    const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('efma-portfolios').upload(filePath, file);
    if (error) throw error;
    const { data } = await supabase.storage.from('efma-portfolios').createSignedUrl(filePath, 60 * 60 * 24 * 365);
    return data?.signedUrl || filePath;
}

export async function fetchUserSubmissions(userId) {
    if (!userId) return [];
    if (!isSupabaseConfigured) {
        return readLocal(DEMO_KEYS.submissions, []).filter((s) => s.user_id === userId);
    }
    const { data, error } = await supabase
        .from('practical_submissions')
        .select('*, courses(title, slug)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
    if (error) return [];
    return data || [];
}

export async function fetchAllSubmissions() {
    if (!isSupabaseConfigured) {
        return readLocal(DEMO_KEYS.submissions, []);
    }
    const { data, error } = await supabase
        .from('practical_submissions')
        .select('*, courses(title, slug), profiles!practical_submissions_user_id_fkey(full_name, church_name, country)')
        .order('created_at', { ascending: false });
    if (error) return [];
    return data || [];
}

export async function createSubmission(payload) {
    if (!isSupabaseConfigured) {
        const list = readLocal(DEMO_KEYS.submissions, []);
        const item = {
            ...payload,
            id: `sub-${Date.now()}`,
            status: 'submitted',
            mentor_feedback: '',
            created_at: new Date().toISOString(),
        };
        writeLocal(DEMO_KEYS.submissions, [item, ...list]);
        return item;
    }

    const { data, error } = await supabase
        .from('practical_submissions')
        .insert(payload)
        .select('*, courses(title, slug)')
        .single();
    if (error) throw error;
    return data;
}

export async function reviewSubmission(submissionId, updates, reviewerId) {
    if (!isSupabaseConfigured) {
        const list = readLocal(DEMO_KEYS.submissions, []);
        const next = list.map((s) =>
            s.id === submissionId ? { ...s, ...updates, reviewed_by: reviewerId } : s
        );
        writeLocal(DEMO_KEYS.submissions, next);
        return next.find((s) => s.id === submissionId);
    }

    const { data, error } = await supabase
        .from('practical_submissions')
        .update({
            ...updates,
            reviewed_by: reviewerId,
            updated_at: new Date().toISOString(),
        })
        .eq('id', submissionId)
        .select()
        .single();
    if (error) throw error;
    return data;
}

// ============================================================================
// FASE 2: SOSTENIBILIDAD Y REPORTES DE APORTES (PAGO MÓVIL / ZELLE / BINANCE)
// ============================================================================

export async function fetchUserPayments(userId) {
    if (!userId) return [];
    if (!isSupabaseConfigured) {
        return readLocal(DEMO_KEYS.payments, []).filter((p) => p.user_id === userId);
    }
    const { data, error } = await supabase
        .from('payment_reports')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
    if (error) return [];
    return data || [];
}

export async function fetchAllPayments() {
    if (!isSupabaseConfigured) {
        return readLocal(DEMO_KEYS.payments, []);
    }
    const { data, error } = await supabase
        .from('payment_reports')
        .select('*, profiles!payment_reports_user_id_fkey(full_name, email, church_name, country)')
        .order('created_at', { ascending: false });
    if (error) return [];
    return data || [];
}

export async function createPaymentReport(payload) {
    if (!isSupabaseConfigured) {
        const list = readLocal(DEMO_KEYS.payments, []);
        const item = {
            ...payload,
            id: `pay-${Date.now()}`,
            status: 'pending',
            created_at: new Date().toISOString(),
        };
        writeLocal(DEMO_KEYS.payments, [item, ...list]);
        return item;
    }

    const { data, error } = await supabase
        .from('payment_reports')
        .insert(payload)
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function updatePaymentStatus(paymentId, status, verifierId) {
    if (!isSupabaseConfigured) {
        const list = readLocal(DEMO_KEYS.payments, []);
        const next = list.map((p) =>
            p.id === paymentId ? { ...p, status, verified_by: verifierId } : p
        );
        writeLocal(DEMO_KEYS.payments, next);
        return next.find((p) => p.id === paymentId);
    }

    const { data, error } = await supabase
        .from('payment_reports')
        .update({ status, verified_by: verifierId })
        .eq('id', paymentId)
        .select()
        .single();
    if (error) throw error;
    return data;
}

// ============================================================================
// FASE 2: CERTIFICADOS OFICIALES EFMA (Emisión y Verificación)
// ============================================================================

export async function fetchUserCertificates(userId) {
    if (!userId) return [];
    if (!isSupabaseConfigured) {
        return readLocal(DEMO_KEYS.certificates, []).filter((c) => c.user_id === userId);
    }
    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', userId)
        .order('issued_at', { ascending: false });
    if (error) return [];
    return data || [];
}

export async function fetchAllCertificates() {
    if (!isSupabaseConfigured) {
        return readLocal(DEMO_KEYS.certificates, []);
    }
    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('issued_at', { ascending: false });
    if (error) return [];
    return data || [];
}

export async function fetchAllProfilesForAdmin() {
    if (!isSupabaseConfigured) {
        return [
            { id: 'demo-student-ve', full_name: 'Carlos Mendoza', email: 'lider@iglesia.org', church_name: 'Iglesia Apostólica Monte Sión', country: 'Venezuela' },
            { id: 'demo-mentor-admin', full_name: 'Ap. Coordinador EFMA', email: 'mentor@fenav.org', church_name: 'FENAV Nacional', country: 'Venezuela' },
        ];
    }
    const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, church_name, country, role')
        .order('created_at', { ascending: false })
        .limit(150);
    if (error) return [];
    return data || [];
}

export async function issueCertificate(payload) {
    const randomChunk = Math.random().toString(36).substring(2, 7).toUpperCase();
    const year = new Date().getFullYear();
    const verificationCode = `EFMA-${year}-${randomChunk}`;

    if (!isSupabaseConfigured) {
        const list = readLocal(DEMO_KEYS.certificates, []);
        const item = {
            ...payload,
            id: `cert-${Date.now()}`,
            verification_code: verificationCode,
            issued_at: new Date().toISOString(),
        };
        writeLocal(DEMO_KEYS.certificates, [item, ...list]);
        return item;
    }

    const { data, error } = await supabase
        .from('certificates')
        .insert({
            ...payload,
            verification_code: verificationCode,
        })
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function verifyCertificateCode(code) {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return null;

    if (!isSupabaseConfigured) {
        const localCerts = readLocal(DEMO_KEYS.certificates, []);
        const match = localCerts.find((c) => c.verification_code.toUpperCase() === clean);
        if (match) return match;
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

// ============================================================================
// FASE 3: EXÁMENES / QUIZZES POR MÓDULO Y ANALÍTICAS DE IMPACTO
// ============================================================================

export async function fetchCourseQuiz(course) {
    if (!course) return null;
    const fallback = FALLBACK_QUIZZES_BY_SLUG[course.slug] || buildDefaultModuleQuiz(course);

    if (!isSupabaseConfigured) {
        return { id: `quiz-${course.id}`, course_id: course.id, ...fallback };
    }

    const { data, error } = await supabase
        .from('course_quizzes')
        .select('*')
        .eq('course_id', course.id)
        .eq('is_published', true)
        .maybeSingle();

    if (error || !data || !Array.isArray(data.questions) || data.questions.length === 0) {
        return { id: `quiz-${course.id}`, course_id: course.id, ...fallback };
    }
    return data;
}

export async function submitQuizAttempt({ course, score, passed, answers, user, profile }) {
    if (!isSupabaseConfigured) {
        let cert = null;
        if (passed && user && course) {
            const list = readLocal(DEMO_KEYS.certificates, []);
            cert = list.find((c) => c.user_id === user.id && c.course_id === course.id);
            if (!cert) {
                cert = {
                    id: `cert-${Date.now()}`,
                    user_id: user.id,
                    school_id: course.school_id,
                    course_id: course.id,
                    recipient_name: profile?.full_name || user.email || 'Estudiante EFMA',
                    title: course.title,
                    certification_level:
                        course.level === 'avanzado'
                            ? 'Nivel 3: Formación Ministerial Avanzada'
                            : course.level === 'intermedio'
                            ? 'Nivel 2: Formación Ministerial Intermedia'
                            : 'Nivel 1: Formación Básica Aprobada',
                    verification_code: `EFMA-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
                    issued_at: new Date().toISOString(),
                };
                writeLocal(DEMO_KEYS.certificates, [cert, ...list]);
            }
        }
        return { passed, score, certificate: cert };
    }

    const { data, error } = await supabase.rpc('submit_quiz_attempt', {
        p_course_id: course.id,
        p_score: score,
        p_passed: passed,
        p_answers: answers,
    });
    if (error) throw error;
    return data;
}

export async function fetchImpactAnalytics() {
    if (!isSupabaseConfigured) {
        const apps = readLocal(DEMO_KEYS.applications, []);
        const certs = readLocal(DEMO_KEYS.certificates, []);
        const churches = readLocal(DEMO_KEYS.churches, DEFAULT_DEMO_CHURCHES);
        return {
            total_students: 24,
            total_churches: churches.length,
            completed_lessons: 68,
            passed_quizzes: Math.max(4, certs.length),
            total_certificates: certs.length,
            pending_applications: apps.filter((a) => ['pending', 'references_check', 'interview'].includes(a.status)).length,
            by_country: [
                { country: 'Venezuela', total: 16 },
                { country: 'Colombia', total: 4 },
                { country: 'Perú', total: 2 },
                { country: 'Ecuador', total: 2 },
            ],
            top_courses: [
                { title: 'Fundamentos del Ministerio y Liderazgo de Servicio', completions: 28 },
                { title: 'Protocolos de Alineación entre Apóstoles y Profetas', completions: 19 },
                { title: 'Módulo 1: Identidad Apostólica y Fundamentos Bíblicos', completions: 14 },
            ],
        };
    }

    const { data, error } = await supabase.rpc('get_efma_impact_analytics');
    if (error) return null;
    return data;
}
