import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Search,
    Sparkles,
    Lock,
    CheckCircle2,
    BookOpen,
    Users,
    Globe2,
    ArrowRight,
    FileCheck2,
    Shield,
    Play,
    X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEfmaTheme } from '../context/ThemeContext';
import CourseCard from '../components/CourseCard';
import { getSchoolTheme, pluralize } from '../lib/schoolThemes';

export default function CatalogPage({ schools, courses }) {
    const { user, profile, progressMap, hasSchoolAccess } = useAuth();
    const { isLight } = useEfmaTheme();
    const [selectedSchoolSlug, setSelectedSchoolSlug] = useState('all');
    const [accessFilter, setAccessFilter] = useState('all');
    const [query, setQuery] = useState('');

    const schoolById = useMemo(() => {
        const map = {};
        for (const s of schools) map[s.id] = s;
        return map;
    }, [schools]);

    const totalLessons = useMemo(
        () => courses.reduce((sum, c) => sum + (c.lessons?.length || 0), 0),
        [courses]
    );

    const activeSchool = useMemo(
        () => schools.find((s) => s.slug === selectedSchoolSlug) || null,
        [schools, selectedSchoolSlug]
    );

    // Siguiente clase sugerida para el banner rápido "Continuar donde lo dejaste"
    const resumeTarget = useMemo(() => {
        if (!user) return null;
        for (const course of courses) {
            const school = schoolById[course.school_id];
            if (!hasSchoolAccess(school)) continue;
            for (const lesson of course.lessons || []) {
                if (!progressMap[lesson.id]?.completed) {
                    return { course, lesson, school };
                }
            }
        }
        return null;
    }, [user, courses, schoolById, progressMap, hasSchoolAccess]);

    const filteredCourses = useMemo(() => {
        return courses.filter((course) => {
            const school = schoolById[course.school_id];
            if (selectedSchoolSlug !== 'all' && school?.slug !== selectedSchoolSlug) {
                return false;
            }
            if (accessFilter !== 'all' && school?.access_mode !== accessFilter) {
                return false;
            }
            if (query.trim()) {
                const q = query.toLowerCase();
                const inTitle = course.title.toLowerCase().includes(q);
                const inDesc = (course.description || '').toLowerCase().includes(q);
                const inLessons = (course.lessons || []).some((l) =>
                    l.title.toLowerCase().includes(q)
                );
                return inTitle || inDesc || inLessons;
            }
            return true;
        });
    }, [courses, schoolById, selectedSchoolSlug, accessFilter, query]);

    const countCompleted = (course) => {
        return (course.lessons || []).filter((l) => progressMap[l.id]?.completed).length;
    };

    return (
        <div className="px-4 md:px-8 py-6 md:py-8 pb-24 max-w-[1400px] mx-auto space-y-10">
            {/* HERO EDITORIAL DE LUJO (Mantiene presencia oscura/dorada en ambos modos para alto impacto visual) */}
            <section className="efma-keep-dark relative overflow-hidden rounded-[2rem] border border-primary/35 bg-gradient-to-br from-[#0E0D0A] via-[#15120B] to-[#0A0A0D] p-7 sm:p-10 md:p-12 shadow-[0_25px_70px_-20px_rgba(0,0,0,0.45)]">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-24 right-10 w-[420px] h-[420px] bg-primary/15 rounded-full blur-[110px]" />
                    <div className="absolute -bottom-24 left-10 w-[340px] h-[340px] bg-amber-600/15 rounded-full blur-[100px]" />
                    <div className="absolute inset-0 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.08]" />
                </div>

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-8 space-y-5">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-primary/40 text-primary text-[11px] font-bold uppercase tracking-widest backdrop-blur-md">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Academia Ministerial Online • Venezuela & LATAM</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.1]">
                            Formación Ministerial de Excelencia para{' '}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-yellow-200 to-primary">
                                Iglesias y Líderes
                            </span>
                        </h1>

                        <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed font-light">
                            Teología práctica, gobierno eclesiástico, carácter profético y mentoría vivencial. Empieza hoy en nuestras rutas abiertas o postula a las Escuelas Apostólica y Profética.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            {user ? (
                                <Link
                                    to={
                                        resumeTarget
                                            ? `/aula/${resumeTarget.course.slug}/${resumeTarget.lesson.slug}`
                                            : '/mi-aprendizaje'
                                    }
                                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-primary via-yellow-400 to-primary text-[#0A0A0A] font-extrabold uppercase text-xs tracking-wider shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:scale-[1.03] transition-all no-underline"
                                >
                                    <Play className="w-4 h-4 fill-current" />
                                    {resumeTarget ? 'Continuar Mi Clase' : 'Ir a Mi Aprendizaje'}
                                </Link>
                            ) : (
                                <Link
                                    to="/registro"
                                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-primary via-yellow-400 to-primary text-[#0A0A0A] font-extrabold uppercase text-xs tracking-wider shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:scale-[1.03] transition-all no-underline"
                                >
                                    Crear Cuenta Gratuita
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            )}

                            <Link
                                to="/postulacion"
                                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-primary/60 text-primary hover:bg-primary hover:text-[#0A0A0A] font-bold uppercase text-xs tracking-wider transition-all no-underline bg-white/5"
                            >
                                <FileCheck2 className="w-4 h-4" />
                                Postular a Escuela Avanzada
                            </Link>
                        </div>
                    </div>

                    {/* Panel de métricas glassmorphism */}
                    <div className="lg:col-span-4 grid grid-cols-2 gap-3">
                        {[
                            { icon: BookOpen, val: pluralize(schools.length, 'Escuela', 'Escuelas'), sub: 'Rutas oficiales' },
                            { icon: Sparkles, val: pluralize(courses.length, 'Módulo', 'Módulos'), sub: 'Pensum práctico' },
                            { icon: Users, val: pluralize(totalLessons, 'Clase', 'Clases'), sub: 'Con guías PDF' },
                            { icon: Globe2, val: 'VE & LATAM', sub: 'Modo datos bajos' },
                        ].map((m, idx) => (
                            <div
                                key={idx}
                                className="rounded-2xl p-4 bg-white/[0.04] border border-white/10 backdrop-blur-md space-y-2"
                            >
                                <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/35 text-primary flex items-center justify-center">
                                    <m.icon className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-sm font-extrabold text-white leading-tight">{m.val}</p>
                                    <p className="text-[11px] text-zinc-400">{m.sub}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CINTA RÁPIDA: CONTINUAR APRENDIENDO (si el estudiante está conectado) */}
            {user && resumeTarget && (
                <div
                    className={`rounded-2xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isLight
                            ? 'bg-white border-amber-300/70 shadow-sm'
                            : 'bg-[#121216] border-primary/35'
                    }`}
                >
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-yellow-500 text-dark flex items-center justify-center shrink-0 shadow-md shadow-primary/20">
                            <Play className="w-5 h-5 fill-current" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-widest text-primary">
                                Retomar formación • {profile?.full_name?.split(' ')[0] || 'Estudiante'}
                            </p>
                            <p className={`text-sm font-extrabold truncate ${isLight ? 'text-zinc-900' : 'text-white'}`}>
                                {resumeTarget.lesson.title}
                            </p>
                            <p className={`text-xs truncate ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                                {resumeTarget.course.title}
                            </p>
                        </div>
                    </div>
                    <Link
                        to={`/aula/${resumeTarget.course.slug}/${resumeTarget.lesson.slug}`}
                        className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider shrink-0 no-underline hover:brightness-105"
                    >
                        Continuar →
                    </Link>
                </div>
            )}

            {/* ESCUELAS Y RUTAS DE FORMACIÓN */}
            <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                    <div>
                        <span className="text-primary font-extrabold text-[11px] uppercase tracking-[0.28em] block mb-1.5">
                            Escuelas y Rutas de Formación
                        </span>
                        <h2 className={`text-2xl md:text-3xl font-extrabold tracking-tight ${isLight ? 'text-zinc-950' : 'text-white'}`}>
                            Elige tu Escuela Ministerial
                        </h2>
                    </div>
                    <p className={`text-xs sm:text-sm max-w-md ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
                        Selecciona una escuela para filtrar sus módulos y descubrir su filosofía, principios rectores y perfil del egresado.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                    {schools.map((school) => {
                        const isSelected = selectedSchoolSlug === school.slug;
                        const schoolCourses = courses.filter((c) => c.school_id === school.id);
                        const unlocked = hasSchoolAccess(school);
                        const sTheme = getSchoolTheme(school.slug);
                        const SchoolIcon = sTheme.icon;

                        return (
                            <button
                                key={school.id}
                                type="button"
                                onClick={() =>
                                    setSelectedSchoolSlug(isSelected ? 'all' : school.slug)
                                }
                                className={`group text-left rounded-3xl overflow-hidden border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                                    isSelected
                                        ? isLight
                                            ? 'bg-white border-amber-500 ring-2 ring-amber-400/35 shadow-lg -translate-y-1'
                                            : 'bg-[#15151A] border-primary ring-2 ring-primary/30 shadow-[0_18px_40px_-15px_rgba(212,175,55,0.28)] -translate-y-1'
                                        : isLight
                                        ? 'bg-white border-stone-200/90 hover:border-amber-400/70 hover:-translate-y-1 shadow-sm'
                                        : 'bg-[#111115] border-zinc-800/90 hover:border-primary/45 hover:-translate-y-1'
                                }`}
                            >
                                {/* Banda cromática superior única por escuela */}
                                <div className={`h-1.5 w-full bg-gradient-to-r ${sTheme.barGradient}`} />

                                <div className="p-6 flex-1 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-4">
                                            <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${
                                                isLight ? sTheme.pillLight : sTheme.iconBg
                                            }`}>
                                                <SchoolIcon className="w-5 h-5" />
                                            </div>

                                            <div className="flex flex-col items-end gap-1">
                                                {school.access_mode === 'open' ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                                        <CheckCircle2 className="w-3 h-3" />
                                                        Abierta
                                                    </span>
                                                ) : unlocked ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-primary/15 text-primary border border-primary/30">
                                                        <CheckCircle2 className="w-3 h-3" />
                                                        Admitido
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                                        <Lock className="w-3 h-3" />
                                                        Postulación
                                                    </span>
                                                )}
                                                <span className={`text-[11px] font-semibold ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                                                    {pluralize(schoolCourses.length, 'módulo', 'módulos')}
                                                </span>
                                            </div>
                                        </div>

                                        <h3 className={`text-base font-extrabold mb-2 leading-snug ${isLight ? 'text-zinc-900' : 'text-white'}`}>
                                            {school.title}
                                        </h3>
                                        <p className={`text-xs leading-relaxed mb-5 ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
                                            {school.subtitle}
                                        </p>
                                    </div>

                                    <div className={`pt-3.5 border-t flex items-center justify-between text-[11px] ${
                                        isLight ? 'border-stone-100' : 'border-zinc-800/90'
                                    }`}>
                                        <span className={isLight ? 'text-zinc-500' : 'text-zinc-400'}>
                                            {school.duration_label}
                                        </span>
                                        <span className="text-primary font-extrabold">
                                            {isSelected ? 'Activa ✓' : 'Explorar →'}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Panel de Detalle de Escuela Seleccionada */}
                {activeSchool && (
                    <div
                        className={`rounded-3xl border p-6 md:p-8 transition-all ${
                            isLight
                                ? 'bg-gradient-to-br from-white to-amber-50/60 border-amber-300/70 shadow-md'
                                : 'bg-gradient-to-br from-[#141418] via-[#101014] to-[#0B0B0D] border-primary/40'
                        }`}
                    >
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                            <div className="max-w-3xl space-y-3">
                                <span className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-primary">
                                    Filosofía y Enfoque • {activeSchool.modality_label}
                                </span>
                                <h3 className={`text-2xl font-extrabold ${isLight ? 'text-zinc-950' : 'text-white'}`}>
                                    {activeSchool.title}
                                </h3>
                                <p className={`text-sm leading-relaxed ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
                                    {activeSchool.description}
                                </p>
                                {activeSchool.philosophy && (
                                    <p className={`text-xs italic border-l-2 border-primary pl-3.5 ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
                                        {activeSchool.philosophy}
                                    </p>
                                )}

                                {Array.isArray(activeSchool.principles) && activeSchool.principles.length > 0 && (
                                    <div className="pt-2">
                                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary mb-2">
                                            Principios Rectores:
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {activeSchool.principles.map((p, i) => (
                                                <div key={i} className={`flex items-start gap-2 text-xs ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
                                                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                                    <span>{p}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col gap-2.5 shrink-0 lg:w-64">
                                {activeSchool.access_mode === 'application_required' &&
                                    !hasSchoolAccess(activeSchool) && (
                                        <Link
                                            to={`/postulacion?escuela=${activeSchool.slug}`}
                                            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-primary to-yellow-500 text-dark font-extrabold text-xs uppercase tracking-wider no-underline hover:brightness-105 transition-all"
                                        >
                                            <FileCheck2 className="w-4 h-4" />
                                            Postular a esta Escuela
                                        </Link>
                                    )}
                                <button
                                    type="button"
                                    onClick={() => setSelectedSchoolSlug('all')}
                                    className={`w-full inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-2xl border text-xs font-bold cursor-pointer ${
                                        isLight
                                            ? 'border-stone-300 text-zinc-700 hover:bg-stone-100'
                                            : 'border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500'
                                    }`}
                                >
                                    <X className="w-3.5 h-3.5" />
                                    Mostrar todas las escuelas
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* BUSCADOR + FILTROS + GRID DE MÓDULOS */}
            <section className="space-y-6">
                <div
                    className={`flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 rounded-2xl p-3.5 border ${
                        isLight
                            ? 'bg-white border-stone-200/90 shadow-sm'
                            : 'bg-[#111115] border-zinc-800/90'
                    }`}
                >
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Buscar módulos o temas (ej. finanzas en crisis, profecía, plantación, 7 esferas)..."
                            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-primary"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-primary cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {[
                            { id: 'all', label: 'Todos' },
                            { id: 'open', label: 'Acceso Abierto' },
                            { id: 'application_required', label: 'Con Postulación' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setAccessFilter(tab.id)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                    accessFilter === tab.id
                                        ? 'bg-primary text-dark shadow-sm'
                                        : isLight
                                        ? 'bg-stone-100 text-zinc-600 hover:text-zinc-950'
                                        : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center justify-between text-xs px-1">
                    <span className={isLight ? 'text-zinc-600 font-medium' : 'text-zinc-400'}>
                        Mostrando <strong className={isLight ? 'text-zinc-950' : 'text-white'}>{pluralize(filteredCourses.length, 'módulo', 'módulos')}</strong>
                        {activeSchool ? ` en ${activeSchool.title}` : ''}
                    </span>
                </div>

                {filteredCourses.length === 0 ? (
                    <div className="text-center py-16 bg-zinc-950 border border-zinc-800 rounded-3xl">
                        <p className="text-zinc-400 text-sm mb-3">
                            No se encontraron módulos con ese criterio de búsqueda.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('');
                                setSelectedSchoolSlug('all');
                                setAccessFilter('all');
                            }}
                            className="text-primary font-bold text-xs uppercase tracking-wider cursor-pointer"
                        >
                            Restablecer filtros
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredCourses.map((course) => {
                            const school = schoolById[course.school_id];
                            return (
                                <CourseCard
                                    key={course.id}
                                    course={course}
                                    school={school}
                                    completedCount={countCompleted(course)}
                                    hasAccess={hasSchoolAccess(school)}
                                />
                            );
                        })}
                    </div>
                )}

                {/* BANNER PARA IGLESIAS */}
                <div className="efma-keep-dark mt-12 rounded-3xl bg-gradient-to-r from-[#11100C] via-[#1B170E] to-[#11100C] border border-primary/40 p-8 md:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-xl">
                    <div className="max-w-2xl space-y-3">
                        <div className="inline-flex items-center gap-2 text-primary text-xs font-extrabold uppercase tracking-widest">
                            <Shield className="w-4 h-4" />
                            <span>EFMA para Iglesias y Redes Ministeriales</span>
                        </div>
                        <h3 className="text-2xl md:text-3xl font-extrabold text-white">
                            ¿Deseas formar a todo el equipo pastoral de tu congregación?
                        </h3>
                        <p className="text-sm text-zinc-300 leading-relaxed">
                            Registra tu iglesia en el <strong className="text-white">Portal de Iglesias</strong>, genera tu código de invitación por WhatsApp y haz seguimiento en tiempo real al crecimiento de tus líderes en Venezuela y Latinoamérica.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
                        <Link
                            to="/iglesia"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-[#0A0A0A] font-extrabold text-xs uppercase tracking-wider no-underline hover:bg-yellow-400 transition-colors"
                        >
                            Ir al Portal de Iglesias
                        </Link>
                        <Link
                            to="/aportes"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-zinc-600 text-zinc-100 hover:border-primary hover:text-primary font-bold text-xs uppercase tracking-wider no-underline transition-colors"
                        >
                            Planes y Becas
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
