import React, { useEffect, useState } from 'react';
import {
    ClipboardCheck,
    ScrollText,
    Rocket,
    Upload,
    CheckCircle2,
    Clock,
    AlertCircle,
    ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    fetchUserSubmissions,
    createSubmission,
    uploadPortfolioFile,
} from '../lib/api';

const SUBMISSION_STATUS = {
    submitted: { label: 'Enviada a Mentor', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30', icon: Clock },
    reviewed: { label: 'En Revisión', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30', icon: Clock },
    approved: { label: 'Aprobada ✓', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', icon: CheckCircle2 },
    needs_revision: { label: 'Requiere Ajustes', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30', icon: AlertCircle },
};

export default function PracticalWorkPage({ courses }) {
    const { user } = useAuth();
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [form, setForm] = useState({
        course_id: courses[0]?.id || '',
        submission_type: 'project',
        title: '',
        content: '',
        attachment_url: '',
        // Campos específicos para Portafolio Profético (PDF págs. 4-5)
        recipient_context: '',
        word_date: new Date().toISOString().slice(0, 10),
        scripture_alignment: '',
        evaluation_result: '',
    });
    const [file, setFile] = useState(null);

    const loadSubmissions = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const list = await fetchUserSubmissions(user.id);
            setSubmissions(list);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSubmissions();
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            let uploadedUrl = form.attachment_url.trim();
            if (file) {
                uploadedUrl = await uploadPortfolioFile(user.id, file);
            }

            const metadata_json =
                form.submission_type === 'prophetic_portfolio'
                    ? {
                          recipient_context: form.recipient_context,
                          word_date: form.word_date,
                          scripture_alignment: form.scripture_alignment,
                          evaluation_result: form.evaluation_result,
                      }
                    : {};

            await createSubmission({
                user_id: user.id,
                course_id: form.course_id || courses[0]?.id,
                submission_type: form.submission_type,
                title: form.title.trim(),
                content: form.content.trim(),
                attachment_url: uploadedUrl,
                metadata_json,
            });

            setSuccess('¡Entrega registrada! Tu mentor asignado podrá revisarla y dejarte retroalimentación.');
            setForm((p) => ({
                ...p,
                title: '',
                content: '',
                attachment_url: '',
                recipient_context: '',
                scripture_alignment: '',
                evaluation_result: '',
            }));
            setFile(null);
            await loadSubmissions();
        } catch (err) {
            setError(err?.message || 'No se pudo guardar la entrega práctica.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="container mx-auto max-w-6xl px-4 md:px-6 py-10 pb-24 space-y-8">
            {/* Cabecera */}
            <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-black border border-primary/30 rounded-3xl p-6 md:p-8 space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-primary">
                    <ClipboardCheck className="w-4 h-4" />
                    Aprender Haciendo • Mentoría Vivencial EFMA
                </span>
                <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                    Proyectos Prácticos y Portafolio Profético
                </h1>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl leading-relaxed">
                    En EFMA la formación se valida con fruto real. Sube aquí tu <strong>proyecto territorial</strong> (Escuela Apostólica), registra tu <strong>portafolio de profecías evaluadas</strong> (Escuela Profética) o entrega talleres prácticos para recibir retroalimentación directa de tu mentor.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Formulario de Nueva Entrega */}
                <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-7 bg-zinc-950 border border-zinc-800/90 rounded-3xl p-6 md:p-7 space-y-5"
                >
                    <h2 className="text-lg font-extrabold text-white border-b border-zinc-800 pb-3">
                        Nueva Entrega Práctica
                    </h2>

                    {error && (
                        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200">
                            {success}
                        </div>
                    )}

                    {/* Tipo de entrega */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[
                            { id: 'project', label: 'Proyecto Apostólico', icon: Rocket, sub: 'Plantación / 7 Esferas' },
                            { id: 'prophetic_portfolio', label: 'Portafolio Profético', icon: ScrollText, sub: 'Registro y evaluación' },
                            { id: 'reflection', label: 'Taller de Módulo', icon: ClipboardCheck, sub: 'Aplicación práctica' },
                        ].map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setForm((p) => ({ ...p, submission_type: opt.id }))}
                                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                    form.submission_type === opt.id
                                        ? 'bg-primary/15 border-primary text-white'
                                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                                }`}
                            >
                                <opt.icon className={`w-4 h-4 mb-1.5 ${form.submission_type === opt.id ? 'text-primary' : 'text-zinc-500'}`} />
                                <p className="text-xs font-extrabold text-white">{opt.label}</p>
                                <p className="text-[10px] text-zinc-400">{opt.sub}</p>
                            </button>
                        ))}
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                            Módulo / Curso relacionado
                        </label>
                        <select
                            value={form.course_id}
                            onChange={(e) => setForm((p) => ({ ...p, course_id: e.target.value }))}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                        >
                            {courses.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                            Título de la entrega *
                        </label>
                        <input
                            type="text"
                            required
                            value={form.title}
                            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                            placeholder={
                                form.submission_type === 'prophetic_portfolio'
                                    ? 'Ej. Palabra corporativa para jornada de oración en Barquisimeto'
                                    : 'Ej. Plan de plantación de células en zona oeste'
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                        />
                    </div>

                    {/* Campos extra para Portafolio Profético (PDF págs. 4-5) */}
                    {form.submission_type === 'prophetic_portfolio' && (
                        <div className="p-4 rounded-2xl bg-violet-500/10 border border-violet-500/25 space-y-3">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                                Protocolo Oficial de Registro Profético (1 Corintios 14:3 / 29)
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                                        Fecha de la palabra
                                    </label>
                                    <input
                                        type="date"
                                        value={form.word_date}
                                        onChange={(e) => setForm((p) => ({ ...p, word_date: e.target.value }))}
                                        className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                                        Destinatario / Contexto
                                    </label>
                                    <input
                                        type="text"
                                        value={form.recipient_context}
                                        onChange={(e) => setForm((p) => ({ ...p, recipient_context: e.target.value }))}
                                        placeholder="Individuo / Iglesia local / Ciudad"
                                        className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                                    Alineación bíblica (¿Edifica, exhorta y consuela?)
                                </label>
                                <input
                                    type="text"
                                    value={form.scripture_alignment}
                                    onChange={(e) => setForm((p) => ({ ...p, scripture_alignment: e.target.value }))}
                                    placeholder="Cita bíblica y confirmación con la Escritura"
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                                    Evaluación previa / Resultado observado
                                </label>
                                <input
                                    type="text"
                                    value={form.evaluation_result}
                                    onChange={(e) => setForm((p) => ({ ...p, evaluation_result: e.target.value }))}
                                    placeholder="¿Fue sometida a pastor/equipo evaluador? ¿Cuál fue el fruto?"
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                            Descripción detallada / Desarrollo *
                        </label>
                        <textarea
                            rows={5}
                            required
                            value={form.content}
                            onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                            placeholder="Detalla objetivos, acciones ejecutadas, aprendizajes o el texto completo de tu entrega..."
                            className="w-full p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Adjuntar archivo PDF / Imagen (Opcional)
                            </label>
                            <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-dashed border-zinc-700 hover:border-primary text-xs text-zinc-300 cursor-pointer">
                                <Upload className="w-4 h-4 text-primary shrink-0" />
                                <span className="truncate">{file ? file.name : 'Seleccionar archivo...'}</span>
                                <input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="hidden"
                                />
                            </label>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                O enlace externo (Google Drive / Docs)
                            </label>
                            <input
                                type="url"
                                value={form.attachment_url}
                                onChange={(e) => setForm((p) => ({ ...p, attachment_url: e.target.value }))}
                                placeholder="https://drive.google.com/..."
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold uppercase text-xs tracking-wider cursor-pointer disabled:opacity-60"
                    >
                        {submitting ? 'Enviando entrega...' : 'Enviar Entrega a Mi Mentor'}
                    </button>
                </form>

                {/* Historial de Entregas */}
                <div className="lg:col-span-5 space-y-4">
                    <h2 className="text-lg font-extrabold text-white">
                        Mis Entregas y Retroalimentación ({submissions.length})
                    </h2>

                    {loading ? (
                        <p className="text-xs text-zinc-400">Cargando tus entregas...</p>
                    ) : submissions.length === 0 ? (
                        <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 text-center text-xs text-zinc-400">
                            Aún no has enviado proyectos ni registros de portafolio. Usa el formulario para subir tu primera práctica.
                        </div>
                    ) : (
                        submissions.map((sub) => {
                            const st = SUBMISSION_STATUS[sub.status] || SUBMISSION_STATUS.submitted;
                            const StIcon = st.icon;
                            const courseTitle =
                                sub.courses?.title ||
                                courses.find((c) => c.id === sub.course_id)?.title ||
                                'Módulo EFMA';
                            return (
                                <div
                                    key={sub.id}
                                    className="bg-zinc-950 border border-zinc-800/90 rounded-2xl p-5 space-y-3"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                                                {sub.submission_type === 'prophetic_portfolio'
                                                    ? 'Portafolio Profético'
                                                    : sub.submission_type === 'project'
                                                    ? 'Proyecto Práctico'
                                                    : 'Taller'}
                                            </span>
                                            <h3 className="text-sm font-extrabold text-white mt-0.5">
                                                {sub.title}
                                            </h3>
                                            <p className="text-[11px] text-zinc-500">{courseTitle}</p>
                                        </div>
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 ${st.cls}`}>
                                            <StIcon className="w-3 h-3" />
                                            {st.label}
                                        </span>
                                    </div>

                                    <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3">
                                        {sub.content}
                                    </p>

                                    {sub.attachment_url && (
                                        <a
                                            href={sub.attachment_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline no-underline"
                                        >
                                            Ver documento adjunto
                                            <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}

                                    {sub.mentor_feedback && (
                                        <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/25 text-xs">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-primary block mb-1">
                                                Retroalimentación del Mentor:
                                            </span>
                                            <p className="text-zinc-200 leading-relaxed">{sub.mentor_feedback}</p>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
