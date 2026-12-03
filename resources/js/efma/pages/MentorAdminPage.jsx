import React, { useEffect, useState } from 'react';
import {
    ShieldCheck,
    Users,
    Video,
    CheckCircle2,
    Save,
    ExternalLink,
    AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    fetchAllApplications,
    updateApplicationDecision,
    updateLessonMedia,
} from '../lib/api';
import { APPLICATION_STATUS_META, CHARACTER_AREAS } from '../lib/i18n';

export default function MentorAdminPage({ schools, courses, onCatalogUpdated }) {
    const { user } = useAuth();
    const [tab, setTab] = useState('applications');
    const [applications, setApplications] = useState([]);
    const [selectedApp, setSelectedApp] = useState(null);
    const [decisionNotes, setDecisionNotes] = useState('');
    const [savingDecision, setSavingDecision] = useState(false);

    // Editor rápido de videos y PDFs
    const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
    const [editingLesson, setEditingLesson] = useState(null);
    const [mediaForm, setMediaForm] = useState({
        video_provider: 'youtube',
        video_id: '',
        audio_url: '',
        pdf_guide_url: '',
    });
    const [mediaSaved, setMediaSaved] = useState('');

    useEffect(() => {
        fetchAllApplications().then((data) => {
            setApplications(data);
            if (data.length > 0) {
                setSelectedApp(data[0]);
                setDecisionNotes(data[0].decision_notes || '');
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
        const updated = await updateApplicationDecision(
            selectedApp.id,
            { [field]: val },
            user?.id
        );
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

    return (
        <div className="container mx-auto max-w-7xl px-4 md:px-6 py-10 pb-24 space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
                <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-1">
                        <ShieldCheck className="w-4 h-4" />
                        Consola de Coordinación EFMA
                    </span>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                        Panel de Mentores & Gestión Académica
                    </h1>
                </div>

                <div className="flex gap-2 bg-zinc-950 p-1 rounded-2xl border border-zinc-800">
                    <button
                        type="button"
                        onClick={() => setTab('applications')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${tab === 'applications'
                                ? 'bg-primary text-dark'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                    >
                        <Users className="w-4 h-4" />
                        Postulaciones ({applications.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('content')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${tab === 'content'
                                ? 'bg-primary text-dark'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                    >
                        <Video className="w-4 h-4" />
                        Videos y Guías PDF
                    </button>
                </div>
            </div>

            {/* TAB 1: EVALUACIÓN DE POSTULACIONES */}
            {tab === 'applications' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Lista de candidatos */}
                    <div className="lg:col-span-4 space-y-3">
                        {applications.length === 0 ? (
                            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 text-center text-xs text-zinc-400">
                                Aún no hay postulaciones registradas. Cuando un candidato complete el formulario en <strong>/efma/postulacion</strong>, aparecerá aquí para evaluación.
                            </div>
                        ) : (
                            applications.map((app) => {
                                const meta = APPLICATION_STATUS_META[app.status] || APPLICATION_STATUS_META.pending;
                                const active = selectedApp?.id === app.id;
                                const schoolObj =
                                    app.schools || schools.find((s) => s.id === app.school_id);
                                return (
                                    <button
                                        key={app.id}
                                        type="button"
                                        onClick={() => handleSelectApp(app)}
                                        className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${active
                                                ? 'bg-zinc-900 border-primary'
                                                : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <p className="text-sm font-extrabold text-white truncate">
                                                {app.full_name}
                                            </p>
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

                    {/* Detalle y Matriz de Decisión */}
                    <div className="lg:col-span-8">
                        {selectedApp ? (
                            <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 md:p-7 space-y-6">
                                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-4">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-white">
                                            {selectedApp.full_name}
                                        </h2>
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

                                {/* Ensayo de llamado */}
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-1.5">
                                        Ensayo de Llamado Ministerial
                                    </h3>
                                    <p className="text-sm text-zinc-300 bg-zinc-900/70 p-4 rounded-2xl border border-zinc-800 leading-relaxed">
                                        {selectedApp.calling_essay || 'Sin ensayo registrado.'}
                                    </p>
                                </div>

                                {/* 3 Referencias */}
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                                        Referencias para Verificación (Instrumento 2)
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {(selectedApp.references_json || []).map((ref, idx) => (
                                            <div key={idx} className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
                                                <p className="text-[10px] font-bold uppercase text-primary mb-1">
                                                    {ref.role}
                                                </p>
                                                <p className="font-bold text-white">{ref.name || '—'}</p>
                                                <p className="text-zinc-400">{ref.phone || '—'}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Autoevaluación de carácter */}
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                                        Instrumento 1: Autoevaluación de Carácter (1–5)
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                        {CHARACTER_AREAS.map((area) => {
                                            const score = selectedApp.character_self_eval?.[area.key] ?? '—';
                                            return (
                                                <div
                                                    key={area.key}
                                                    className="p-3 rounded-xl bg-zinc-900 border border-zinc-800"
                                                >
                                                    <p className="text-[11px] text-zinc-400 truncate">{area.label}</p>
                                                    <p className="text-base font-extrabold text-primary mt-0.5">
                                                        {score} <span className="text-[10px] text-zinc-500">/ 5</span>
                                                    </p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Checklist de proceso */}
                                <div className="flex flex-wrap gap-4 p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
                                    <label className="inline-flex items-center gap-2 text-xs text-white font-semibold cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(selectedApp.references_verified)}
                                            onChange={() => handleToggleCheck('references_verified')}
                                            className="accent-primary"
                                        />
                                        Paso 2: Referencias verificadas por teléfono/reunión
                                    </label>
                                    <label className="inline-flex items-center gap-2 text-xs text-white font-semibold cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(selectedApp.interview_completed)}
                                            onChange={() => handleToggleCheck('interview_completed')}
                                            className="accent-primary"
                                        />
                                        Paso 3: Entrevista personal completada (2 evaluadores)
                                    </label>
                                </div>

                                {/* Notas y Matriz de Decisión */}
                                <div className="space-y-3 pt-2 border-t border-zinc-800">
                                    <label className="block text-xs font-bold uppercase tracking-wider text-primary">
                                        Matriz de Decisión y Plan de Desarrollo
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={decisionNotes}
                                        onChange={(e) => setDecisionNotes(e.target.value)}
                                        placeholder="Observaciones de los evaluadores o plan de desarrollo personal si es Aceptado Condicional..."
                                        className="w-full p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                    />

                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            { status: 'approved', label: 'Aceptado (Desbloquear Escuela)', cls: 'bg-emerald-500 text-dark' },
                                            { status: 'conditional', label: 'Aceptado Condicional', cls: 'bg-amber-400 text-dark' },
                                            { status: 'basic_level', label: 'Aceptado Nivel Básico', cls: 'bg-teal-400 text-dark' },
                                            { status: 'interview', label: 'Pasar a Entrevista', cls: 'bg-zinc-800 text-white border border-zinc-700' },
                                            { status: 'rejected', label: 'No Aceptado', cls: 'bg-rose-500/20 text-rose-300 border border-rose-500/40' },
                                        ].map((btn) => (
                                            <button
                                                key={btn.status}
                                                type="button"
                                                disabled={savingDecision}
                                                onClick={() => handleDecision(btn.status)}
                                                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all hover:brightness-110 ${btn.cls}`}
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

            {/* TAB 2: GESTOR DE VIDEOS Y GUÍAS PDF */}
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
                                    className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${editingLesson?.id === lesson.id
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
                                    <h3 className="text-lg font-extrabold text-white">
                                        {editingLesson.title}
                                    </h3>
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
                                            placeholder="Ej. https://youtu.be/dQw4w9WgXcQ o iframe Bunny"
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
                                Selecciona una clase a la izquierda para vincular su video de YouTube, Vimeo o Bunny Stream y su guía PDF descargable.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
