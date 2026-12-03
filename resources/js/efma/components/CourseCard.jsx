import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, BookOpen, Lock, CheckCircle2, ArrowRight, Sparkles, User } from 'lucide-react';
import { getSchoolTheme, pluralize } from '../lib/schoolThemes';
import { useEfmaTheme } from '../context/ThemeContext';

const LEVEL_LABELS = {
    basico: 'Básico',
    intermedio: 'Intermedio',
    avanzado: 'Avanzado',
};

export default function CourseCard({ course, school, completedCount = 0, hasAccess = true }) {
    const { isLight } = useEfmaTheme();
    const theme = getSchoolTheme(school?.slug);
    const SchoolIcon = theme.icon;

    const totalLessons = course.lessons?.length || 0;
    const percent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
    const levelLabel = LEVEL_LABELS[course.level] || 'Básico';
    const isRestricted = school?.access_mode === 'application_required' && !hasAccess;
    const modNum = String(course.module_number || course.order_index || 1).padStart(2, '0');

    return (
        <Link
            to={`/curso/${course.slug}`}
            className={`group flex flex-col justify-between rounded-3xl overflow-hidden border transition-all duration-300 hover:-translate-y-1.5 no-underline ${isLight
                    ? 'bg-white border-stone-200/90 hover:border-amber-400/80 shadow-[0_12px_30px_-15px_rgba(15,23,42,0.12)] hover:shadow-[0_24px_45px_-16px_rgba(182,141,28,0.28)]'
                    : 'bg-[#111115] border-zinc-800/90 hover:border-primary/60 hover:shadow-[0_22px_45px_-15px_rgba(212,175,55,0.2)]'
                }`}
        >
            <div>
                {/* PORTADA ARTÍSTICA DIFERENCIADA POR ESCUELA */}
                <div
                    className={`efma-keep-dark relative h-32 p-5 flex flex-col justify-between overflow-hidden bg-gradient-to-br ${theme.coverGradient}`}
                >
                    {/* Resplandor y trama decorativa */}
                    <div className={`absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl ${theme.accentGlow} pointer-events-none`} />
                    <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:18px_18px] opacity-25 pointer-events-none" />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[10px] font-extrabold uppercase tracking-widest text-white">
                            Módulo {modNum} • {levelLabel}
                        </span>

                        {school?.access_mode === 'open' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 backdrop-blur-md">
                                <Sparkles className="w-3 h-3" />
                                Abierto
                            </span>
                        ) : hasAccess ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-primary/25 text-yellow-200 border border-primary/45 backdrop-blur-md">
                                <CheckCircle2 className="w-3 h-3" />
                                Admitido
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/55 text-zinc-200 border border-white/15 backdrop-blur-md">
                                <Lock className="w-3 h-3 text-primary" />
                                Postulación
                            </span>
                        )}
                    </div>

                    <div className="relative z-10 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                            <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${theme.iconBg}`}>
                                <SchoolIcon className="w-4 h-4" />
                            </div>
                            <span className="text-[11px] font-bold text-white/90 truncate">
                                {school?.title || 'EFMA'}
                            </span>
                        </div>
                        {percent === 100 && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-dark text-[10px] font-extrabold">
                                100% ✓
                            </span>
                        )}
                    </div>
                </div>

                {/* CUERPO EDITORIAL */}
                <div className="p-5 sm:p-6">
                    <h3
                        className={`text-base sm:text-lg font-extrabold leading-snug mb-2 transition-colors ${isLight
                                ? 'text-zinc-900 group-hover:text-[#9E7710]'
                                : 'text-white group-hover:text-primary'
                            }`}
                    >
                        {course.title}
                    </h3>

                    <p
                        className={`text-xs leading-relaxed line-clamp-2 mb-4 ${isLight ? 'text-zinc-600' : 'text-zinc-400'
                            }`}
                    >
                        {course.description}
                    </p>

                    <div className={`flex items-center gap-1.5 text-[11px] font-medium ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        <User className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate">{course.instructor_name}</span>
                    </div>
                </div>
            </div>

            {/* PIE CON PROGRESO Y CTA */}
            <div
                className={`px-5 sm:px-6 py-4 border-t space-y-3 ${isLight ? 'border-stone-100 bg-stone-50/70' : 'border-zinc-800/80 bg-black/25'
                    }`}
            >
                {percent > 0 && (
                    <div>
                        <div className="flex justify-between text-[11px] mb-1">
                            <span className={isLight ? 'text-zinc-500' : 'text-zinc-400'}>Tu progreso</span>
                            <span className="text-primary font-extrabold">{percent}%</span>
                        </div>
                        <div className={`h-1.5 w-full rounded-full overflow-hidden ${isLight ? 'bg-stone-200' : 'bg-zinc-800'}`}>
                            <div
                                className={`h-full bg-gradient-to-r ${theme.barGradient} rounded-full transition-all`}
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                    </div>
                )}

                <div className="flex items-center justify-between text-xs">
                    <div className={`flex items-center gap-3 ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        <span className="inline-flex items-center gap-1 font-medium">
                            <BookOpen className="w-3.5 h-3.5 text-primary" />
                            {pluralize(totalLessons, 'clase', 'clases')}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium">
                            <Clock className="w-3.5 h-3.5 text-primary" />
                            {course.estimated_minutes || 90}m
                        </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-primary font-extrabold text-xs group-hover:translate-x-0.5 transition-transform">
                        {isRestricted ? 'Ver temario' : percent > 0 ? 'Continuar' : 'Empezar'}
                        <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
