import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, BookOpen, Lock, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';

const LEVEL_LABELS = {
    basico: { text: 'Nivel Básico', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    intermedio: { text: 'Nivel Intermedio', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    avanzado: { text: 'Nivel Avanzado', cls: 'bg-violet-500/15 text-violet-300 border-violet-500/30' },
};

export default function CourseCard({ course, school, completedCount = 0, hasAccess = true }) {
    const totalLessons = course.lessons?.length || 0;
    const percent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
    const levelInfo = LEVEL_LABELS[course.level] || LEVEL_LABELS.basico;
    const isRestricted = school?.access_mode === 'application_required' && !hasAccess;

    return (
        <Link
            to={`/curso/${course.slug}`}
            className="group flex flex-col justify-between bg-zinc-950 border border-zinc-800/90 hover:border-primary/60 rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(212,175,55,0.12)] no-underline"
        >
            <div>
                {/* Cabecera de badges */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${levelInfo.cls}`}>
                        {levelInfo.text}
                    </span>

                    {school?.access_mode === 'open' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/30">
                            <Sparkles className="w-3 h-3" />
                            Acceso Abierto
                        </span>
                    ) : hasAccess ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" />
                            Admitido
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-900 text-zinc-400 border border-zinc-700">
                            <Lock className="w-3 h-3 text-primary" />
                            Con Postulación
                        </span>
                    )}
                </div>

                {/* Escuela padre */}
                {school && (
                    <p className="text-[11px] font-bold uppercase tracking-wider text-primary/90 mb-1.5 truncate">
                        {school.title}
                    </p>
                )}

                {/* Título y descripción */}
                <h3 className="text-lg font-extrabold text-white group-hover:text-primary transition-colors leading-snug mb-2.5">
                    {course.title}
                </h3>

                <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3 mb-5">
                    {course.description}
                </p>
            </div>

            <div className="pt-4 border-t border-zinc-800/80 space-y-3">
                {/* Barra de progreso si tiene clases completadas */}
                {percent > 0 && (
                    <div>
                        <div className="flex justify-between text-[11px] mb-1">
                            <span className="text-zinc-400">Tu progreso</span>
                            <span className="text-primary font-bold">{percent}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-primary to-yellow-400 rounded-full transition-all"
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                    </div>
                )}

                <div className="flex items-center justify-between text-xs text-zinc-400">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5 text-primary" />
                            {totalLessons} clases
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-primary" />
                            {course.estimated_minutes || 90} min
                        </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-primary font-bold text-xs group-hover:translate-x-0.5 transition-transform">
                        {isRestricted ? 'Ver temario' : percent > 0 ? 'Continuar' : 'Empezar'}
                        <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
