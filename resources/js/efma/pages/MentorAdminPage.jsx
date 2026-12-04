import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ShieldCheck,
    Users,
    Video,
    CheckCircle2,
    Save,
    ExternalLink,
    AlertTriangle,
    ClipboardCheck,
    HeartHandshake,
    Award,
    BarChart3,
    Globe2,
    BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    fetchAllApplications,
    updateApplicationDecision,
    updateLessonMedia,
    fetchAllSubmissions,
    reviewSubmission,
    fetchAllPayments,
    updatePaymentStatus,
    fetchAllCertificates,
    fetchAllProfilesForAdmin,
    issueCertificate,
    fetchImpactAnalytics,
} from '../lib/api';
import { APPLICATION_STATUS_META, CHARACTER_AREAS } from '../lib/i18n';

const CERT_LEVELS = [
    'Nivel 1: Formación Básica Aprobada',
    'Nivel 2: Ministerio Supervisado',
    'Nivel 3: Reconocimiento Ministerial en Red',
];

export default function MentorAdminPage({ schools, courses, onCatalogUpdated }) {
    const { user } = useAuth();
    const [tab, setTab] = useState('applications');

    // Postulaciones
    const [applications, setApplications] = useState([]);
    const [selectedApp, setSelectedApp] = useState(null);
    const [decisionNotes, setDecisionNotes] = useState('');
    const [savingDecision, setSavingDecision] = useState(false);

    // Editor de videos y PDFs
    const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
    const [editingLesson, setEditingLesson] = useState(null);
    const [mediaForm, setMediaForm] = useState({
        video_provider: 'youtube',
        video_id: '',
        audio_url: '',
        pdf_guide_url: '',
    });
    const [mediaSaved, setMediaSaved] = useState('');

    // Fase 2: Prácticas, Aportes y Certificados
    const [submissions, setSubmissions] = useState([]);
    const [feedbackBySub, setFeedbackBySub] = useState({});
    const [payments, setPayments] = useState([]);
    const [certificates, setCertificates] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [certForm, setCertForm] = useState({
        user_id: '',
        recipient_name: '',
        school_id: schools[0]?.id || '',
        title: schools[0]?.title || '',
        certification_level: CERT_LEVELS[0],
    });
    const [issuingCert, setIssuingCert] = useState(false);
    const [certCreated, setCertCreated] = useState(null);
    const [analytics, setAnalytics] = useState(null);

    useEffect(() => {
        fetchAllApplications().then((data) => {
            setApplications(data);
            if (data.length > 0) {
                setSelectedApp(data[0]);
                setDecisionNotes(data[0].decision_notes || '');
            }
        });
        fetchAllSubmissions().then(setSubmissions);
        fetchAllPayments().then(setPayments);
        fetchAllCertificates().then(setCertificates);
        fetchImpactAnalytics().then(setAnalytics);
        fetchAllProfilesForAdmin().then((profs) => {
            setProfiles(profs);
            if (profs.length > 0) {
                setCertForm((p) => ({
                    ...p,
                    user_id: p.user_id || profs[0].id,
                    recipient_name: p.recipient_name || profs[0].full_name || profs[0].email,
                }));
            }
        });
    }, []);

    const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

    const handleSelectApp = (app) => {
        setSelectedApp(app);
        setDecisionNotes(app.decision_notes || '');
    };

    const handleDecision = async (nextStatus) => {
        if (!selectedApp) return;
        setSavingDecision(true);
        try {
            const updated = await updateApplicationDecision(
                selectedApp.id,
                {
                    status: nextStatus,
                    decision_notes: decisionNotes,
                    references_verified: selectedApp.references_verified,
                    interview_completed: selectedApp.interview_completed,
                },
                user?.id
            );
            setApplications((prev) =>
                prev.map((a) => (a.id === selectedApp.id ? { ...a, ...updated } : a))
            );
            setSelectedApp((prev) => ({ ...prev, ...updated }));
        } finally {
            setSavingDecision(false);
        }
    };

    const handleToggleCheck = async (field) => {
        if (!selectedApp) return;
        const val = !selectedApp[field];
        const updated = await updateApplicationDecision(selectedApp.id, { [field]: val }, user?.id);
        setApplications((prev) =>
            prev.map((a) => (a.id === selectedApp.id ? { ...a, [field]: val, ...updated } : a))
        );
        setSelectedApp((prev) => ({ ...prev, [field]: val }));
    };

    const openLessonEditor = (lesson) => {
        setEditingLesson(lesson);
        setMediaForm({
            video_provider: lesson.video_provider || 'youtube',
            video_id: lesson.video_id || '',
            audio_url: lesson.audio_url || '',
            pdf_guide_url: lesson.pdf_guide_url || '',
        });
        setMediaSaved('');
    };

    const handleSaveMedia = async (e) => {
        e.preventDefault();
        if (!editingLesson) return;
        await updateLessonMedia(editingLesson.id, mediaForm);
        setMediaSaved('Guardado correctamente ✓');
        if (onCatalogUpdated) await onCatalogUpdated();
        setTimeout(() => setMediaSaved(''), 3000);
    };

    const handleReviewSub = async (subId, status) => {
        const feedback = feedbackBySub[subId] ?? '';
        const updated = await reviewSubmission(subId, { status, mentor_feedback: feedback }, user?.id);
        setSubmissions((prev) =>
            prev.map((s) => (s.id === subId ? { ...s, ...updated, status, mentor_feedback: feedback } : s))
        );
    };

    const handlePaymentAction = async (paymentId, status) => {
        await updatePaymentStatus(paymentId, status, user?.id);
        setPayments((prev) => prev.map((p) => (p.id === paymentId ? { ...p, status } : p)));
    };

    const handleIssueCertificate = async (e) => {
        e.preventDefault();
        if (!certForm.user_id || !certForm.recipient_name.trim()) return;
        setIssuingCert(true);
        try {
            const created = await issueCertificate({
                user_id: certForm.user_id,
                school_id: certForm.school_id || null,
                recipient_name: certForm.recipient_name.trim(),
                title: certForm.title.trim(),
                certification_level: certForm.certification_level,
            });
            setCertCreated(created);
            setCertificates((prev) => [created, ...prev]);
        } finally {
            setIssuingCert(false);
        }
    };

    return (
        <div className="container mx-auto max-w-7xl px-4 md:px-6 py-10 pb-24 space-y-8">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
                <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-1">
                        <ShieldCheck className="w-4 h-4" />
                        Consola de Coordinación EFMA
                    </span>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                        Panel de Mentores & Gestión Académica
                    </h1>
                </div>

                <div className="flex flex-wrap gap-1.5 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800">
                    {[
                        { id: 'analytics', label: 'Impacto LATAM', icon: BarChart3 },
                        { id: 'applications', label: `Postulaciones (${applications.length})`, icon: Users },
                        { id: 'submissions', label: `Prácticas (${submissions.length})`, icon: ClipboardCheck },
                        { id: 'payments', label: `Aportes (${payments.length})`, icon: HeartHandshake },
                        { id: 'certificates', label: `Certificados (${certificates.length})`, icon: Award },
                        { id: 'content', label: 'Videos & PDFs', icon: Video },
                    ].map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTab(t.id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                                tab === t.id
                                    ? 'bg-primary text-dark'
                                    : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            <t.icon className="w-3.5 h-3.5" />
                            <span>{t.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* TAB 0: ANALÍTICAS DE IMPACTO LONGITUDINAL (FASE 3) */}
            {tab === 'analytics' && (
                <div className="space-y-6">
                    {!analytics ? (
                        <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-10 text-center text-sm text-zinc-400">
                            Ejecuta <code className="text-primary">003_efma_fase3.sql</code> en Supabase para activar las métricas de impacto en tiempo real.
                        </div>
                    ) : (
                        <>
                            {/* KPIs Ejecutivos */}
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                {[
                                    { label: 'Estudiantes', val: analytics.total_students, sub: 'Registrados' },
                                    { label: 'Iglesias', val: analytics.total_churches, sub: 'Activas en red' },
                                    { label: 'Clases Vistas', val: analytics.completed_lessons, sub: 'Completadas' },
                                    { label: 'Exámenes', val: analytics.passed_quizzes, sub: 'Aprobados' },
                                    { label: 'Certificados', val: analytics.total_certificates, sub: 'Con código QR' },
                                    { label: 'Por Evaluar', val: analytics.pending_applications, sub: 'Postulaciones' },
                                ].map((kpi) => (
                                    <div
                                        key={kpi.label}
                                        className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-1"
                                    >
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                                            {kpi.label}
                                        </p>
                                        <p className="text-2xl font-extrabold text-primary">{kpi.val}</p>
                                        <p className="text-[11px] text-zinc-500">{kpi.sub}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Alcance por Países */}
                                <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-4">
                                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                                        <Globe2 className="w-4 h-4 text-primary" />
                                        Alcance por País (Venezuela & LATAM)
                                    </h3>
                                    <div className="space-y-3">
                                        {(analytics.by_country || []).map((row) => {
                                            const maxVal = Math.max(
                                                1,
                                                ...(analytics.by_country || []).map((x) => x.total)
                                            );
                                            const pct = Math.round((row.total / maxVal) * 100);
                                            return (
                                                <div key={row.country} className="space-y-1">
                                                    <div className="flex justify-between text-xs">
                                                        <span className="font-bold text-white">{row.country}</span>
                                                        <span className="text-primary font-extrabold">{row.total}</span>
                                                    </div>
                                                    <div className="h-2 rounded-full bg-zinc-900 overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-primary to-yellow-400 rounded-full"
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Top Módulos Cursados */}
                                <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-4">
                                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                                        <BookOpen className="w-4 h-4 text-primary" />
                                        Módulos con Mayor Actividad
                                    </h3>
                                    <div className="space-y-3">
                                        {(analytics.top_courses || []).map((c, idx) => (
                                            <div
                                                key={idx}
                                                className="p-3.5 rounded-2xl bg-zinc-900/70 border border-zinc-800 flex items-center justify-between gap-3"
                                            >
                                                <span className="text-xs font-bold text-white truncate">
                                                    {idx + 1}. {c.title}
                                                </span>
                                                <span className="px-2.5 py-1 rounded-full bg-primary/15 text-primary font-extrabold text-[11px] shrink-0">
                                                    {c.completions} clases
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* TAB 1: POSTULACIONES */}
            {tab === 'applications' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-4 space-y-3">
                        {applications.length === 0 ? (
                            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 text-center text-xs text-zinc-400">
                                Aún no hay postulaciones registradas.
                            </div>
                        ) : (
                            applications.map((app) => {
                                const meta = APPLICATION_STATUS_META[app.status] || APPLICATION_STATUS_META.pending;
                                const active = selectedApp?.id === app.id;
                                const schoolObj = app.schools || schools.find((s) => s.id === app.school_id);
                                return (
                                    <button
                                        key={app.id}
                                        type="button"
                                        onClick={() => handleSelectApp(app)}
                                        className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                                            active
                                                ? 'bg-zinc-900 border-primary'
                                                : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <p className="text-sm font-extrabold text-white truncate">{app.full_name}</p>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.color}`}>
                                                {meta.label}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-primary truncate">
                                            {schoolObj?.title || 'Escuela Avanzada'}
                                        </p>
                                        <p className="text-[11px] text-zinc-400 mt-1">
                                            {app.church_network} • {app.country} ({app.years_in_ministry} años)
                                        </p>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    <div className="lg:col-span-8">
                        {selectedApp ? (
                            <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 md:p-7 space-y-6">
                                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-4">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-white">{selectedApp.full_name}</h2>
                                        <p className="text-xs text-zinc-400 mt-1">
                                            {selectedApp.ministry_role} en <strong>{selectedApp.church_network}</strong> • {selectedApp.state_city}, {selectedApp.country} • {selectedApp.years_in_ministry} años en liderazgo
                                        </p>
                                    </div>
                                    {selectedApp.unresolved_scandal && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold">
                                            <AlertTriangle className="w-3.5 h-3.5" />
                                            Bandera Roja Declarada
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-1.5">
                                        Ensayo de Llamado Ministerial
                                    </h3>
                                    <p className="text-sm text-zinc-300 bg-zinc-900/70 p-4 rounded-2xl border border-zinc-800 leading-relaxed">
                                        {selectedApp.calling_essay || 'Sin ensayo registrado.'}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                                        Referencias para Verificación (Instrumento 2)
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {(selectedApp.references_json || []).map((ref, idx) => (
                                            <div key={idx} className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
                                                <p className="text-[10px] font-bold uppercase text-primary mb-1">{ref.role}</p>
                                                <p className="font-bold text-white">{ref.name || '—'}</p>
                                                <p className="text-zinc-400">{ref.phone || '—'}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                                        Instrumento 1: Autoevaluación de Carácter (1–5)
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                        {CHARACTER_AREAS.map((area) => (
                                            <div key={area.key} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                                                <p className="text-[11px] text-zinc-400 truncate">{area.label}</p>
                                                <p className="text-base font-extrabold text-primary mt-0.5">
                                                    {selectedApp.character_self_eval?.[area.key] ?? '—'}{' '}
                                                    <span className="text-[10px] text-zinc-500">/ 5</span>
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-4 p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
                                    <label className="inline-flex items-center gap-2 text-xs text-white font-semibold cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(selectedApp.references_verified)}
                                            onChange={() => handleToggleCheck('references_verified')}
                                            className="accent-primary"
                                        />
                                        Paso 2: Referencias verificadas
                                    </label>
                                    <label className="inline-flex items-center gap-2 text-xs text-white font-semibold cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(selectedApp.interview_completed)}
                                            onChange={() => handleToggleCheck('interview_completed')}
                                            className="accent-primary"
                                        />
                                        Paso 3: Entrevista completada
                                    </label>
                                </div>

                                <div className="space-y-3 pt-2 border-t border-zinc-800">
                                    <label className="block text-xs font-bold uppercase tracking-wider text-primary">
                                        Matriz de Decisión y Plan de Desarrollo
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={decisionNotes}
                                        onChange={(e) => setDecisionNotes(e.target.value)}
                                        placeholder="Observaciones de los evaluadores o plan de desarrollo personal..."
                                        className="w-full p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                    />
                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            { status: 'approved', label: 'Aceptado (Desbloquear)', cls: 'bg-emerald-500 text-dark' },
                                            { status: 'conditional', label: 'Aceptado Condicional', cls: 'bg-amber-400 text-dark' },
                                            { status: 'basic_level', label: 'Nivel Básico', cls: 'bg-teal-400 text-dark' },
                                            { status: 'interview', label: 'Pasar a Entrevista', cls: 'bg-zinc-800 text-white border border-zinc-700' },
                                            { status: 'rejected', label: 'No Aceptado', cls: 'bg-rose-500/20 text-rose-300 border border-rose-500/40' },
                                        ].map((btn) => (
                                            <button
                                                key={btn.status}
                                                type="button"
                                                disabled={savingDecision}
                                                onClick={() => handleDecision(btn.status)}
                                                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer ${btn.cls}`}
                                            >
                                                {btn.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-12 text-center text-sm text-zinc-500">
                                Selecciona una postulación a la izquierda para evaluarla.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 2: REVISIÓN DE PRÁCTICAS Y PORTAFOLIO PROFÉTICO */}
            {tab === 'submissions' && (
                <div className="space-y-4">
                    {submissions.length === 0 ? (
                        <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-10 text-center text-sm text-zinc-400">
                            Aún no hay entregas de proyectos prácticos o portafolios proféticos.
                        </div>
                    ) : (
                        submissions.map((sub) => (
                            <div
                                key={sub.id}
                                className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-4"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                                            {sub.submission_type === 'prophetic_portfolio'
                                                ? 'Portafolio Profético'
                                                : sub.submission_type === 'project'
                                                ? 'Proyecto Práctico'
                                                : 'Taller'} • {sub.courses?.title || 'Módulo EFMA'}
                                        </span>
                                        <h3 className="text-lg font-extrabold text-white">{sub.title}</h3>
                                        <p className="text-xs text-zinc-400">
                                            Alumno: <strong className="text-zinc-200">{sub.profiles?.full_name || 'Estudiante EFMA'}</strong>
                                            {sub.profiles?.church_name ? ` • ${sub.profiles.church_name}` : ''}
                                        </p>
                                    </div>
                                    <span className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-xs font-bold text-primary uppercase">
                                        {sub.status}
                                    </span>
                                </div>

                                <p className="text-sm text-zinc-300 bg-zinc-900/70 p-4 rounded-2xl border border-zinc-800 leading-relaxed whitespace-pre-line">
                                    {sub.content}
                                </p>

                                {sub.attachment_url && (
                                    <a
                                        href={sub.attachment_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline no-underline"
                                    >
                                        Abrir archivo adjunto <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                )}

                                <div className="flex flex-col md:flex-row gap-3 pt-2 border-t border-zinc-800">
                                    <input
                                        type="text"
                                        value={feedbackBySub[sub.id] ?? sub.mentor_feedback ?? ''}
                                        onChange={(e) =>
                                            setFeedbackBySub((p) => ({ ...p, [sub.id]: e.target.value }))
                                        }
                                        placeholder="Escribe retroalimentación pastoral o ajustes sugeridos..."
                                        className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:border-primary focus:outline-none"
                                    />
                                    <div className="flex gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => handleReviewSub(sub.id, 'approved')}
                                            className="px-4 py-2.5 rounded-xl bg-emerald-500 text-dark font-extrabold text-xs cursor-pointer"
                                        >
                                            Aprobar ✓
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleReviewSub(sub.id, 'needs_revision')}
                                            className="px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs cursor-pointer"
                                        >
                                            Pedir Ajustes
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* TAB 3: VERIFICACIÓN DE APORTES / PAGOS */}
            {tab === 'payments' && (
                <div className="space-y-3">
                    {payments.length === 0 ? (
                        <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-10 text-center text-sm text-zinc-400">
                            No hay reportes de Pago Móvil, Zelle, Binance o becas pendientes.
                        </div>
                    ) : (
                        payments.map((pay) => (
                            <div
                                key={pay.id}
                                className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-extrabold text-white">
                                            {pay.profiles?.full_name || 'Estudiante EFMA'}
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] font-bold uppercase">
                                            {pay.method}
                                        </span>
                                        <span className="text-xs font-mono text-zinc-300">
                                            Ref: <strong>{pay.reference_number}</strong>
                                        </span>
                                    </div>
                                    <p className="text-xs text-zinc-400">
                                        Plan: {pay.plan_type} • ${pay.amount_usd} USD
                                        {pay.amount_ves > 0 ? ` (${pay.amount_ves} Bs)` : ''} • {pay.notes || 'Sin notas'}
                                    </p>
                                    {pay.receipt_url && (
                                        <a
                                            href={pay.receipt_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline no-underline"
                                        >
                                            Ver comprobante adjunto <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <span className="px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-[10px] font-bold uppercase text-zinc-300">
                                        {pay.status}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handlePaymentAction(pay.id, 'verified')}
                                        className="px-3.5 py-2 rounded-xl bg-emerald-500 text-dark font-extrabold text-xs cursor-pointer"
                                    >
                                        Verificar ✓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handlePaymentAction(pay.id, 'rejected')}
                                        className="px-3.5 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold text-xs cursor-pointer"
                                    >
                                        Rechazar
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* TAB 4: EMISIÓN DE CERTIFICADOS */}
            {tab === 'certificates' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <form
                        onSubmit={handleIssueCertificate}
                        className="lg:col-span-5 bg-zinc-950 border border-primary/35 rounded-3xl p-6 space-y-4"
                    >
                        <h2 className="text-base font-extrabold text-white border-b border-zinc-800 pb-3">
                            Emitir Nuevo Certificado Oficial
                        </h2>

                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Seleccionar Estudiante Registrado *
                            </label>
                            <select
                                value={certForm.user_id}
                                onChange={(e) => {
                                    const found = profiles.find((pr) => pr.id === e.target.value);
                                    setCertForm((p) => ({
                                        ...p,
                                        user_id: e.target.value,
                                        recipient_name: found?.full_name || found?.email || p.recipient_name,
                                    }));
                                }}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            >
                                {profiles.map((pr) => (
                                    <option key={pr.id} value={pr.id}>
                                        {pr.full_name || pr.email} ({pr.church_name || pr.country})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Nombre impreso en el Diploma *
                            </label>
                            <input
                                type="text"
                                required
                                value={certForm.recipient_name}
                                onChange={(e) => setCertForm((p) => ({ ...p, recipient_name: e.target.value }))}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Escuela / Programa Acreditado *
                            </label>
                            <select
                                value={certForm.school_id}
                                onChange={(e) => {
                                    const sch = schools.find((s) => s.id === e.target.value);
                                    setCertForm((p) => ({
                                        ...p,
                                        school_id: e.target.value,
                                        title: sch?.title || p.title,
                                    }));
                                }}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            >
                                {schools.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Nivel de Certificación (PDF pág. 11)
                            </label>
                            <select
                                value={certForm.certification_level}
                                onChange={(e) =>
                                    setCertForm((p) => ({ ...p, certification_level: e.target.value }))
                                }
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            >
                                {CERT_LEVELS.map((lvl) => (
                                    <option key={lvl} value={lvl}>
                                        {lvl}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={issuingCert}
                            className="w-full py-3 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                        >
                            {issuingCert ? 'Emitiendo...' : 'Generar Certificado con Código QR'}
                        </button>

                        {certCreated && (
                            <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 space-y-1">
                                <p className="font-bold">¡Certificado emitido: {certCreated.verification_code}!</p>
                                <Link
                                    to={`/certificados/${certCreated.verification_code}`}
                                    className="text-primary font-bold underline block"
                                >
                                    Abrir diploma imprimible con QR →
                                </Link>
                            </div>
                        )}
                    </form>

                    <div className="lg:col-span-7 space-y-3">
                        <h3 className="text-base font-extrabold text-white">
                            Certificados Emitidos ({certificates.length})
                        </h3>
                        {certificates.length === 0 ? (
                            <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 text-center text-xs text-zinc-400">
                                Aún no se han emitido certificados desde este panel.
                            </div>
                        ) : (
                            certificates.map((c) => (
                                <div
                                    key={c.id}
                                    className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                    <div>
                                        <p className="text-sm font-extrabold text-white">{c.recipient_name}</p>
                                        <p className="text-xs text-primary">{c.title}</p>
                                        <p className="text-[11px] text-zinc-400">
                                            {c.certification_level} • <span className="font-mono text-zinc-300">{c.verification_code}</span>
                                        </p>
                                    </div>
                                    <Link
                                        to={`/certificados/${c.verification_code}`}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 border border-primary/40 text-primary text-xs font-bold no-underline hover:bg-primary hover:text-dark shrink-0"
                                    >
                                        Ver Diploma QR →
                                    </Link>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* TAB 5: VIDEOS Y GUÍAS PDF */}
            {tab === 'content' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800 rounded-3xl p-5 space-y-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-primary mb-2">
                                Seleccionar Módulo / Curso
                            </label>
                            <select
                                value={selectedCourse?.id || ''}
                                onChange={(e) => {
                                    setSelectedCourseId(e.target.value);
                                    setEditingLesson(null);
                                }}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            >
                                {courses.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            {(selectedCourse?.lessons || []).map((lesson, idx) => (
                                <button
                                    key={lesson.id}
                                    type="button"
                                    onClick={() => openLessonEditor(lesson)}
                                    className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                        editingLesson?.id === lesson.id
                                            ? 'bg-primary/15 border-primary text-white'
                                            : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold truncate">
                                            {idx + 1}. {lesson.title}
                                        </p>
                                        <p className="text-[10px] text-zinc-500">
                                            {lesson.video_id ? `Video: ${lesson.video_provider}` : 'Sin video cargado'}
                                            {lesson.pdf_guide_url ? ' • PDF ✓' : ''}
                                        </p>
                                    </div>
                                    <ExternalLink className="w-3.5 h-3.5 text-primary shrink-0" />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-7 bg-zinc-950 border border-zinc-800 rounded-3xl p-6">
                        {editingLesson ? (
                            <form onSubmit={handleSaveMedia} className="space-y-4">
                                <div className="border-b border-zinc-800 pb-3">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                                        Editando Clase
                                    </span>
                                    <h3 className="text-lg font-extrabold text-white">{editingLesson.title}</h3>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                            Proveedor de Video
                                        </label>
                                        <select
                                            value={mediaForm.video_provider}
                                            onChange={(e) =>
                                                setMediaForm((p) => ({ ...p, video_provider: e.target.value }))
                                            }
                                            className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                        >
                                            <option value="youtube">YouTube (Oculto/Unlisted)</option>
                                            <option value="vimeo">Vimeo</option>
                                            <option value="bunny">Bunny.net Stream (HLS)</option>
                                            <option value="hls">MP4 / Stream Directo</option>
                                        </select>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                            URL o ID del Video
                                        </label>
                                        <input
                                            type="text"
                                            value={mediaForm.video_id}
                                            onChange={(e) =>
                                                setMediaForm((p) => ({ ...p, video_id: e.target.value }))
                                            }
                                            placeholder="Ej. https://youtu.be/... o iframe Bunny Stream"
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                        Enlace de Guía de Estudio PDF (Descargable Offline)
                                    </label>
                                    <input
                                        type="url"
                                        value={mediaForm.pdf_guide_url}
                                        onChange={(e) =>
                                            setMediaForm((p) => ({ ...p, pdf_guide_url: e.target.value }))
                                        }
                                        placeholder="https://.../guia-modulo-1.pdf"
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                        Enlace de Audio Ligero MP3 (Modo Datos Bajos Venezuela)
                                    </label>
                                    <input
                                        type="url"
                                        value={mediaForm.audio_url}
                                        onChange={(e) =>
                                            setMediaForm((p) => ({ ...p, audio_url: e.target.value }))
                                        }
                                        placeholder="https://.../clase-1-audio.mp3"
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                    />
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                                        {mediaSaved && <CheckCircle2 className="w-4 h-4" />}
                                        {mediaSaved}
                                    </span>
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                                    >
                                        <Save className="w-4 h-4" />
                                        Guardar Multimedia
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="py-16 text-center text-sm text-zinc-500">
                                Selecciona una clase a la izquierda para vincular su video y guía PDF descargable.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
