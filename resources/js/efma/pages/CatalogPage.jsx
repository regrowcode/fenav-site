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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';

export default function CatalogPage({ schools, courses }) {
    const { user, progressMap, hasSchoolAccess } = useAuth();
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
        <div className="pb-24">
            {/* HERO EFMA */}
            <section className="relative overflow-hidden border-b border-primary/25 bg-dark py-16 md:py-24 px-4 md:px-6">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-24 right-1/4 w-[460px] h-[460px] bg-primary/10 rounded-full blur-[120px]" />
                    <div className="absolute -bottom-24 left-1/4 w-[380px] h-[380px] bg-yellow-600/10 rounded-full blur-[100px]" />
                    <div className="absolute inset-0 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:38px_38px] opacity-[0.06]" />
                </div>

                <div className="container mx-auto max-w-7xl relative z-10">
                    <div className="max-w-4xl mx-auto text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900/90 border border-primary/35 text-primary text-xs font-bold uppercase tracking-widest mb-6">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Fase 1 Piloto "Semilla" • Acceso Gratuito para Iglesias</span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.1] mb-6">
                            Formación Ministerial Online para{' '}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-yellow-200 to-primary">
                                Iglesias en Venezuela y LATAM
                            </span>
                        </h1>

                        <p className="text-sm sm:text-base md:text-lg text-zinc-300 max-w-3xl mx-auto leading-relaxed mb-9 font-light">
                            <strong className="text-white font-semibold">EFMA</strong> combina teología práctica, gobierno eclesiástico, carácter profético y mentoría vivencial. Empieza hoy en nuestras rutas abiertas o postula a las Escuelas Apostólica y Profética.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
                            {user ? (
                                <Link
                                    to="/mi-aprendizaje"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold uppercase text-xs tracking-widest shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:scale-105 transition-all no-underline"
                                >
                                    Ir a Mi Aprendizaje
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            ) : (
                                <Link
                                    to="/registro"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold uppercase text-xs tracking-widest shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:scale-105 transition-all no-underline"
                                >
                                    Crear Cuenta Gratuita
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            )}

                            <Link
                                to="/postulacion"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-primary/60 text-primary hover:bg-primary hover:text-dark font-bold uppercase text-xs tracking-widest transition-all no-underline"
                            >
                                <FileCheck2 className="w-4 h-4" />
                                Postular a Escuela Avanzada
                            </Link>
                        </div>

                        {/* Métricas rápidas */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
                            {[
                                { icon: BookOpen, val: `${schools.length} Escuelas`, sub: 'Rutas ministeriales' },
                                { icon: Sparkles, val: `${courses.length} Módulos`, sub: 'Contenido práctico' },
                                { icon: Users, val: `${totalLessons} Clases`, sub: 'Con guías offline' },
                                { icon: Globe2, val: 'VE & LATAM', sub: 'Optimizado baja señal' },
                            ].map((m, idx) => (
                                <div
                                    key={idx}
                                    className="bg-zinc-950/80 border border-zinc-800/90 rounded-2xl p-4 text-left flex items-center gap-3"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                                        <m.icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-extrabold text-white leading-tight">{m.val}</p>
                                        <p className="text-[11px] text-zinc-400">{m.sub}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* RUTAS / ESCUELAS EFMA */}
            <section className="container mx-auto max-w-7xl px-4 md:px-6 pt-14">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <span className="text-primary font-bold text-xs uppercase tracking-[0.28em] block mb-2">
                            Escuelas y Rutas de Formación
                        </span>
                        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                            Elige tu Escuela Ministerial
                        </h2>
                    </div>
                    <p className="text-xs md:text-sm text-zinc-400 max-w-md">
                        Haz clic en una escuela para filtrar sus módulos y conocer su filosofía, principios rectores y perfil del egresado.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                    {schools.map((school) => {
                        const isSelected = selectedSchoolSlug === school.slug;
                        const schoolCourses = courses.filter((c) => c.school_id === school.id);
                        const unlocked = hasSchoolAccess(school);

                        return (
                            <button
                                key={school.id}
                                type="button"
                                onClick={() =>
                                    setSelectedSchoolSlug(isSelected ? 'all' : school.slug)
                                }
                                className={`text-left rounded-3xl p-6 border transition-all cursor-pointer flex flex-col justify-between ${
                                    isSelected
                                        ? 'bg-zinc-900 border-primary shadow-[0_0_30px_rgba(212,175,55,0.18)]'
                                        : 'bg-zinc-950 border-zinc-800/90 hover:border-primary/45'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-4">
                                        {school.access_mode === 'open' ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                                <CheckCircle2 className="w-3 h-3" />
                                                Abierta
                                            </span>
                                        ) : unlocked ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/30">
                                                <CheckCircle2 className="w-3 h-3" />
                                                Admitido
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                                <Lock className="w-3 h-3" />
                                                Con Postulación
                                            </span>
                                        )}
                                        <span className="text-[11px] text-zinc-400 font-semibold">
                                            {schoolCourses.length} módulos
                                        </span>
                                    </div>

                                    <h3 className="text-base font-extrabold text-white mb-2 leading-snug">
                                        {school.title}
                                    </h3>
                                    <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                                        {school.subtitle}
                                    </p>
                                </div>

                                <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-[11px]">
                                    <span className="text-zinc-400">{school.duration_label}</span>
                                    <span className="text-primary font-bold">
                                        {isSelected ? 'Mostrando ✓' : 'Explorar →'}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Panel de detalle de la escuela seleccionada */}
                {activeSchool && (
                    <div className="mb-12 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-950 to-black border border-primary/35 p-6 md:p-8">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                            <div className="max-w-3xl space-y-3">
                                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
                                    Filosofía y Enfoque • {activeSchool.modality_label}
                                </span>
                                <h3 className="text-2xl font-extrabold text-white">
                                    {activeSchool.title}
                                </h3>
                                <p className="text-sm text-zinc-300 leading-relaxed">
                                    {activeSchool.description}
                                </p>
                                {activeSchool.philosophy && (
                                    <p className="text-xs text-zinc-400 italic border-l-2 border-primary pl-3">
                                        {activeSchool.philosophy}
                                    </p>
                                )}

                                {Array.isArray(activeSchool.principles) &&
                                    activeSchool.principles.length > 0 && (
                                        <div className="pt-2">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-primary mb-2">
                                                Principios Rectores:
                                            </p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {activeSchool.principles.map((p, i) => (
                                                    <div
                                                        key={i}
                                                        className="flex items-start gap-2 text-xs text-zinc-300"
                                                    >
                                                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                                        <span>{p}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                            </div>

                            <div className="flex flex-col gap-3 shrink-0 lg:w-72">
                                {activeSchool.access_mode === 'application_required' &&
                                    !hasSchoolAccess(activeSchool) && (
                                        <Link
                                            to={`/postulacion?escuela=${activeSchool.slug}`}
                                            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-primary to-yellow-500 text-dark font-extrabold text-xs uppercase tracking-wider no-underline hover:scale-[1.02] transition-all"
                                        >
                                            <FileCheck2 className="w-4 h-4" />
                                            Postular a esta Escuela
                                        </Link>
                                    )}
                                <button
                                    type="button"
                                    onClick={() => setSelectedSchoolSlug('all')}
                                    className="w-full px-5 py-2.5 rounded-2xl border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 text-xs font-bold cursor-pointer"
                                >
                                    Ver todas las escuelas
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* BARRA DE BÚSQUEDA Y FILTROS */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8 bg-zinc-950 border border-zinc-800/90 rounded-2xl p-4">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Buscar cursos, módulos o temas (ej. finanzas en crisis, profecía, plantación)..."
                            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-primary"
                        />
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
                                        ? 'bg-primary text-dark'
                                        : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* GRID DE CURSOS / MÓDULOS */}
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
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

                {/* BANNER PARA IGLESIAS EN VENEZUELA Y LATAM */}
                <div className="mt-16 rounded-3xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-primary/35 p-8 md:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                    <div className="max-w-2xl space-y-3">
                        <div className="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
                            <Shield className="w-4 h-4" />
                            <span>EFMA para Iglesias y Redes Ministeriales</span>
                        </div>
                        <h3 className="text-2xl md:text-3xl font-extrabold text-white">
                            ¿Deseas formar a todo el equipo pastoral de tu congregación?
                        </h3>
                        <p className="text-sm text-zinc-300 leading-relaxed">
                            En nuestra <strong className="text-white">Fase 1 Piloto "Semilla"</strong> las rutas abiertas son 100% gratuitas. Las iglesias afiliadas a FENAV e iglesias aliadas de Latinoamérica contarán con cupos grupales, cuotas simbólicas adaptadas (Pago Móvil, Zelle, Binance) y acompañamiento de mentores regionales.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
                        <Link
                            to="/postulacion"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-dark font-extrabold text-xs uppercase tracking-wider no-underline hover:bg-yellow-400 transition-colors"
                        >
                            Postular Líderes
                        </Link>
                        <Link
                            to="/certificados"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-zinc-700 text-zinc-200 hover:border-primary hover:text-primary font-bold text-xs uppercase tracking-wider no-underline transition-colors"
                        >
                            Verificar Certificado
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
