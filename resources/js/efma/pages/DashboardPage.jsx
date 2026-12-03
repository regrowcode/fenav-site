import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Play,
    BookOpen,
    CheckCircle2,
    FileCheck2,
    Award,
    ArrowRight,
    Clock,
    ShieldCheck,
    MapPin,
    Church,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchUserApplications, fetchUserCertificates } from '../lib/api';
import { APPLICATION_STATUS_META } from '../lib/i18n';

export default function DashboardPage({ schools, courses }) {
    const { user, profile, progressMap, hasSchoolAccess, isStaff } = useAuth();
    const [applications, setApplications] = useState([]);
    const [certificates, setCertificates] = useState([]);

    useEffect(() => {
        if (!user) return;
        fetchUserApplications(user.id).then(setApplications);
        fetchUserCertificates(user.id).then(setCertificates);
    }, [user]);

    const stats = useMemo(() => {
        let totalLessons = 0;
        let completedLessons = 0;
        let nextTarget = null;

        for (const course of courses) {
            const school = schools.find((s) => s.id === course.school_id);
            const accessible = hasSchoolAccess(school);
            for (const lesson of course.lessons || []) {
                if (accessible) totalLessons += 1;
                if (progressMap[lesson.id]?.completed) {
                    completedLessons += 1;
                } else if (accessible && !nextTarget) {
                    nextTarget = { course, lesson, school };
                }
            }
        }

        return { totalLessons, completedLessons, nextTarget };
    }, [courses, schools, progressMap, hasSchoolAccess]);

    const schoolSummaries = useMemo(() => {
        return schools.map((school) => {
            const sCourses = courses.filter((c) => c.school_id === school.id);
            const allLessons = sCourses.flatMap((c) => c.lessons || []);
            const done = allLessons.filter((l) => progressMap[l.id]?.completed).length;
            const total = allLessons.length;
            const percent = total > 0 ? Math.round((done / total) * 100) : 0;
            return {
                school,
                coursesCount: sCourses.length,
                firstCourse: sCourses[0] || null,
                done,
                total,
                percent,
                unlocked: hasSchoolAccess(school),
            };
        });
    }, [schools, courses, progressMap, hasSchoolAccess]);

    return (
        <div className="container mx-auto max-w-7xl px-4 md:px-6 py-10 pb-24 space-y-10">
            {/* Cabecera del Estudiante */}
            <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-black border border-primary/30 rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
                        Mi Campus EFMA
                    </span>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                        ¡Bienvenido, {profile?.full_name || user?.email}!
                    </h1>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                        {profile?.church_name && (
                            <span className="inline-flex items-center gap-1.5">
                                <Church className="w-3.5 h-3.5 text-primary" />
                                {profile.church_name}
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-primary" />
                            {profile?.state_city ? `${profile.state_city}, ` : ''}
                            {profile?.country || 'Venezuela'}
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="px-4 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-center min-w-[115px]">
                        <p className="text-xl font-extrabold text-primary">{stats.completedLessons}</p>
                        <p className="text-[10px] uppercase tracking-wider text-zinc-400">Clases Completadas</p>
                    </div>
                    <div className="px-4 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-center min-w-[115px]">
                        <p className="text-xl font-extrabold text-white">{applications.length}</p>
                        <p className="text-[10px] uppercase tracking-wider text-zinc-400">Postulaciones</p>
                    </div>
                    {isStaff && (
                        <Link
                            to="/admin"
                            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-primary/15 border border-primary/40 text-primary font-extrabold text-xs uppercase tracking-wider no-underline hover:bg-primary hover:text-dark transition-all"
                        >
                            <ShieldCheck className="w-4 h-4" />
                            Ir al Panel Mentor
                        </Link>
                    )}
                </div>
            </div>

            {/* Continuar donde lo dejaste */}
            {stats.nextTarget && (
                <div className="bg-zinc-950 border border-primary/40 rounded-3xl p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-primary">
                            <Clock className="w-3.5 h-3.5" />
                            Continuar tu formación
                        </span>
                        <h2 className="text-xl font-extrabold text-white">
                            {stats.nextTarget.lesson.title}
                        </h2>
                        <p className="text-xs text-zinc-400">
                            {stats.nextTarget.school?.title} • {stats.nextTarget.course.title}
                        </p>
                    </div>
                    <Link
                        to={`/aula/${stats.nextTarget.course.slug}/${stats.nextTarget.lesson.slug}`}
                        className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold text-xs uppercase tracking-wider shrink-0 no-underline hover:scale-105 transition-all"
                    >
                        <Play className="w-4 h-4 fill-current" />
                        Entrar a la Clase
                    </Link>
                </div>
            )}

            {/* Progreso por Escuela */}
            <div>
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-xl font-extrabold text-white">Tus Rutas y Escuelas</h2>
                    <Link to="/" className="text-xs font-bold text-primary hover:underline no-underline">
                        Explorar todo el catálogo →
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {schoolSummaries.map(({ school, coursesCount, firstCourse, done, total, percent, unlocked }) => (
                        <div
                            key={school.id}
                            className="bg-zinc-950 border border-zinc-800/90 rounded-3xl p-6 flex flex-col justify-between gap-5"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                            unlocked
                                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                        }`}
                                    >
                                        {unlocked ? 'Activa en tu cuenta' : 'Requiere Postulación'}
                                    </span>
                                    <span className="text-xs text-zinc-400">
                                        {coursesCount} módulos • {total} clases
                                    </span>
                                </div>

                                <h3 className="text-lg font-extrabold text-white mb-1">{school.title}</h3>
                                <p className="text-xs text-zinc-400 leading-relaxed">{school.subtitle}</p>
                            </div>

                            <div className="space-y-3">
                                {unlocked && (
                                    <div>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-zinc-400">
                                                {done} de {total} clases completadas
                                            </span>
                                            <span className="text-primary font-bold">{percent}%</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-zinc-900 overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-primary to-yellow-400 transition-all"
                                                style={{ width: `${percent}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-end">
                                    {unlocked && firstCourse ? (
                                        <Link
                                            to={`/curso/${firstCourse.slug}`}
                                            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary hover:text-yellow-300 no-underline"
                                        >
                                            <BookOpen className="w-4 h-4" />
                                            <span>{done > 0 ? 'Continuar escuela' : 'Iniciar escuela'}</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </Link>
                                    ) : (
                                        <Link
                                            to={`/postulacion?escuela=${school.slug}`}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary/15 border border-primary/35 text-primary hover:bg-primary hover:text-dark font-bold text-xs transition-all no-underline"
                                        >
                                            <FileCheck2 className="w-3.5 h-3.5" />
                                            Postular Ahora
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Estado de Postulaciones */}
            <div className="bg-zinc-950 border border-zinc-800/90 rounded-3xl p-6 md:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div>
                        <h2 className="text-lg font-extrabold text-white">Estado de tus Postulaciones</h2>
                        <p className="text-xs text-zinc-400">
                            Seguimiento de admisión para Escuela Apostólica y Escuela Profética.
                        </p>
                    </div>
                    <Link
                        to="/postulacion"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 border border-primary/40 text-primary text-xs font-bold hover:bg-primary hover:text-dark transition-all no-underline"
                    >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Nueva Postulación
                    </Link>
                </div>

                {applications.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center">
                        <p className="text-xs text-zinc-400 mb-3">
                            Aún no has enviado postulaciones a las escuelas de formación avanzada.
                        </p>
                        <Link
                            to="/postulacion"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline no-underline"
                        >
                            Completar formulario y autoevaluación de carácter →
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {applications.map((app) => {
                            const meta = APPLICATION_STATUS_META[app.status] || APPLICATION_STATUS_META.pending;
                            const schoolObj =
                                app.schools || schools.find((s) => s.id === app.school_id);
                            return (
                                <div
                                    key={app.id}
                                    className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            {schoolObj?.title || 'Escuela Avanzada EFMA'}
                                        </p>
                                        <p className="text-xs text-zinc-400">
                                            Enviada el {new Date(app.created_at).toLocaleDateString()} • Iglesia: {app.church_network || '—'}
                                        </p>
                                        {app.decision_notes && (
                                            <p className="text-xs text-primary/90 mt-1">
                                                Nota del evaluador: {app.decision_notes}
                                            </p>
                                        )}
                                    </div>
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${meta.color}`}
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        {meta.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Accesos Rápidos Fase 2 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link
                    to="/iglesia"
                    className="bg-zinc-950 border border-zinc-800/90 hover:border-primary/50 rounded-2xl p-5 flex items-center justify-between gap-3 transition-all no-underline group"
                >
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-primary">Equipos Ministeriales</p>
                        <p className="text-sm font-extrabold text-white mt-0.5 group-hover:text-primary transition-colors">
                            Mi Iglesia y Código de Equipo
                        </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                </Link>
                <Link
                    to="/practicas"
                    className="bg-zinc-950 border border-zinc-800/90 hover:border-primary/50 rounded-2xl p-5 flex items-center justify-between gap-3 transition-all no-underline group"
                >
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-primary">Mentoría Vivencial</p>
                        <p className="text-sm font-extrabold text-white mt-0.5 group-hover:text-primary transition-colors">
                            Proyectos y Portafolio Profético
                        </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                </Link>
                <Link
                    to="/aportes"
                    className="bg-zinc-950 border border-zinc-800/90 hover:border-primary/50 rounded-2xl p-5 flex items-center justify-between gap-3 transition-all no-underline group"
                >
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-primary">Sostenibilidad</p>
                        <p className="text-sm font-extrabold text-white mt-0.5 group-hover:text-primary transition-colors">
                            Aportes, Pago Móvil y Becas
                        </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                </Link>
            </div>

            {/* Mis Certificados Obtenidos */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                            <Award className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-base font-extrabold text-white">
                                Mis Certificados Oficiales ({certificates.length})
                            </h3>
                            <p className="text-xs text-zinc-400">
                                Diplomas acreditados por FENAV con código QR verificable y formato listo para imprimir en PDF.
                            </p>
                        </div>
                    </div>
                    <Link
                        to="/certificados"
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-zinc-700 hover:border-primary text-xs font-bold text-zinc-200 hover:text-primary no-underline shrink-0"
                    >
                        Verificar Código
                    </Link>
                </div>

                {certificates.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                        {certificates.map((cert) => (
                            <Link
                                key={cert.id}
                                to={`/certificados/${cert.verification_code}`}
                                className="p-4 rounded-2xl bg-zinc-900/80 border border-primary/30 hover:border-primary flex items-center justify-between gap-3 no-underline transition-all"
                            >
                                <div>
                                    <p className="text-sm font-extrabold text-white">{cert.title}</p>
                                    <p className="text-xs text-primary">{cert.certification_level}</p>
                                    <p className="text-[10px] font-mono text-zinc-400 mt-1">{cert.verification_code}</p>
                                </div>
                                <span className="px-3 py-1.5 rounded-xl bg-primary text-dark font-extrabold text-[11px] shrink-0">
                                    Ver PDF/QR
                                </span>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
