import React from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    BookOpen,
    Clock,
    CheckCircle2,
    Lock,
    Play,
    FileCheck2,
    Sparkles,
    Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { enrollOpenSchool } from '../lib/api';
import { getSchoolTheme, pluralize } from '../lib/schoolThemes';

export default function CourseDetailPage({ schools, courses }) {
    const { courseSlug } = useParams();
    const navigate = useNavigate();
    const { user, progressMap, hasSchoolAccess, refreshUserData } = useAuth();

    const course = courses.find((c) => c.slug === courseSlug);
    if (!course) {
        return (
            <div className="container mx-auto max-w-4xl px-4 py-20 text-center">
                <h2 className="text-2xl font-extrabold text-white mb-3">Curso no encontrado</h2>
                <Link to="/" className="text-primary font-bold text-sm no-underline">
                    ← Volver al catálogo EFMA
                </Link>
            </div>
        );
    }

    const school = schools.find((s) => s.id === course.school_id);
    const sTheme = getSchoolTheme(school?.slug);
    const SchoolIcon = sTheme.icon;
    const lessons = course.lessons || [];
    const unlocked = hasSchoolAccess(school);
    const completedCount = lessons.filter((l) => progressMap[l.id]?.completed).length;
    const progressPercent = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

    // Primera lección pendiente o primera lección del curso
    const nextLesson =
        lessons.find((l) => !progressMap[l.id]?.completed && (unlocked || l.is_free_preview)) ||
        lessons[0];

    const handleStartCourse = async () => {
        if (!nextLesson) return;
        if (user && school?.access_mode === 'open') {
            try {
                await enrollOpenSchool(user.id, school.id);
                await refreshUserData();
            } catch {
                // continuar al aula
            }
        }
        navigate(`/aula/${course.slug}/${nextLesson.slug}`);
    };

    return (
        <div className="pb-24">
            {/* Cabecera del Curso con Portada de Escuela */}
            <section className={`efma-keep-dark relative overflow-hidden bg-gradient-to-br ${sTheme.coverGradient} border-b border-primary/30 py-12 md:py-16 px-4 md:px-6`}>
                <div className={`absolute -top-24 right-10 w-80 h-80 rounded-full blur-[110px] ${sTheme.accentGlow} pointer-events-none`} />
                <div className="container mx-auto max-w-6xl relative z-10">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-primary mb-6 no-underline"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Volver al Catálogo EFMA
                    </Link>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        <div className="lg:col-span-8 space-y-4">
                            <div className="flex flex-wrap items-center gap-2">
                                {school && (
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${sTheme.iconBg}`}>
                                        <SchoolIcon className="w-3.5 h-3.5" />
                                        {school.title}
                                    </span>
                                )}
                                {school?.access_mode === 'open' ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                        <Sparkles className="w-3 h-3" />
                                        Acceso Abierto
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                        <Lock className="w-3 h-3" />
                                        Requiere Postulación Aprobada
                                    </span>
                                )}
                            </div>

                            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                                {course.title}
                            </h1>

                            <p className="text-sm md:text-base text-zinc-300 leading-relaxed">
                                {course.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-zinc-400">
                                <span className="inline-flex items-center gap-1.5">
                                    <BookOpen className="w-4 h-4 text-primary" />
                                    {pluralize(lessons.length, 'sesión práctica', 'sesiones prácticas')}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Clock className="w-4 h-4 text-primary" />
                                    {course.estimated_minutes || 90} min estimados
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Award className="w-4 h-4 text-primary" />
                                    Docente: <strong className="text-white">{course.instructor_name}</strong>
                                </span>
                            </div>
                        </div>

                        {/* Tarjeta de Acción */}
                        <div className="lg:col-span-4 bg-zinc-900/90 border border-primary/35 rounded-3xl p-6 space-y-4 shadow-xl">
                            {progressPercent > 0 && (
                                <div>
                                    <div className="flex justify-between text-xs mb-1.5">
                                        <span className="text-zinc-400">Progreso del módulo</span>
                                        <span className="text-primary font-extrabold">{progressPercent}%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-zinc-950 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-primary to-yellow-400"
                                            style={{ width: `${progressPercent}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            {unlocked ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleStartCourse}
                                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold uppercase text-xs tracking-wider shadow-lg shadow-primary/25 hover:scale-[1.02] transition-all cursor-pointer"
                                    >
                                        <Play className="w-4 h-4 fill-current" />
                                        {completedCount > 0 ? 'Continuar Módulo' : 'Comenzar Módulo Ahora'}
                                    </button>
                                    <Link
                                        to={`/examen/${course.slug}`}
                                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-primary/50 text-primary hover:bg-primary hover:text-dark font-bold text-xs uppercase tracking-wider transition-all no-underline"
                                    >
                                        <Award className="w-4 h-4" />
                                        Presentar Examen y Certificar
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to={`/postulacion?escuela=${school?.slug || ''}`}
                                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold uppercase text-xs tracking-wider shadow-lg shadow-primary/25 hover:scale-[1.02] transition-all no-underline"
                                    >
                                        <FileCheck2 className="w-4 h-4" />
                                        Postular a esta Escuela
                                    </Link>
                                    {lessons.some((l) => l.is_free_preview) && (
                                        <button
                                            type="button"
                                            onClick={handleStartCourse}
                                            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-zinc-700 hover:border-primary text-zinc-200 hover:text-primary font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                                        >
                                            <Play className="w-3.5 h-3.5" />
                                            Ver Clase de Muestra Gratis
                                        </button>
                                    )}
                                </>
                            )}

                            <p className="text-[11px] text-zinc-400 leading-relaxed text-center">
                                Incluye guías prácticas descargables y modo bajo consumo para estudiar desde cualquier ciudad de Venezuela o Latinoamérica.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Temario y Perfil del Egresado */}
            <section className="container mx-auto max-w-6xl px-4 md:px-6 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Temario de Clases */}
                <div className="lg:col-span-8 space-y-4">
                    <h2 className="text-xl font-extrabold text-white mb-4">
                        Contenido y Clases del Módulo
                    </h2>

                    <div className="space-y-3">
                        {lessons.map((lesson, index) => {
                            const done = Boolean(progressMap[lesson.id]?.completed);
                            const canOpen = unlocked || lesson.is_free_preview;
                            const mins = Math.max(1, Math.round((lesson.duration_seconds || 900) / 60));

                            return (
                                <div
                                    key={lesson.id}
                                    className="bg-zinc-950 border border-zinc-800/90 hover:border-primary/40 rounded-2xl p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                    <div className="flex items-start gap-4">
                                        <div
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${done
                                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                                    : canOpen
                                                        ? 'bg-primary/15 text-primary border border-primary/30'
                                                        : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
                                                }`}
                                        >
                                            {done ? (
                                                <CheckCircle2 className="w-5 h-5" />
                                            ) : canOpen ? (
                                                index + 1
                                            ) : (
                                                <Lock className="w-4 h-4" />
                                            )}
                                        </div>

                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                <h3 className="text-sm md:text-base font-bold text-white">
                                                    {lesson.title}
                                                </h3>
                                                {lesson.is_free_preview && !unlocked && (
                                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold uppercase">
                                                        Muestra Gratis
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-zinc-400 leading-relaxed mb-1.5">
                                                {lesson.summary}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500">
                                                <span>{mins} min</span>
                                                {lesson.biblical_refs && (
                                                    <span className="text-primary/80">
                                                        📖 {lesson.biblical_refs}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {canOpen ? (
                                        <Link
                                            to={`/aula/${course.slug}/${lesson.slug}`}
                                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 border border-primary/40 text-primary hover:bg-primary hover:text-dark font-bold text-xs shrink-0 transition-all no-underline"
                                        >
                                            <Play className="w-3.5 h-3.5" />
                                            {done ? 'Repasar' : 'Ver Clase'}
                                        </Link>
                                    ) : (
                                        <span className="text-[11px] text-zinc-500 font-semibold shrink-0">
                                            Solo admitidos
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Columna derecha: Perfil del Egresado */}
                <div className="lg:col-span-4 space-y-6">
                    {school && Array.isArray(school.graduate_profile) && school.graduate_profile.length > 0 && (
                        <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-primary block mb-2">
                                Perfil del Egresado
                            </span>
                            <h3 className="text-lg font-extrabold text-white mb-4">
                                Al completar esta escuela serás capaz de:
                            </h3>
                            <ul className="space-y-3">
                                {school.graduate_profile.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed">
                                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
