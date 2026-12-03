import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    FileCheck2,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ShieldAlert,
    UserCheck,
    Sliders,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { submitApplication } from '../lib/api';
import { CHARACTER_AREAS, LATAM_COUNTRIES } from '../lib/i18n';

const INITIAL_CHARACTER = CHARACTER_AREAS.reduce((acc, item) => {
    acc[item.key] = 4;
    return acc;
}, {});

export default function ApplicationPage({ schools }) {
    const { user, profile } = useAuth();
    const [searchParams] = useSearchParams();
    const preselectedSlug = searchParams.get('escuela') || '';

    const restrictedSchools = useMemo(
        () => schools.filter((s) => s.access_mode === 'application_required'),
        [schools]
    );

    const defaultSchool =
        restrictedSchools.find((s) => s.slug === preselectedSlug) || restrictedSchools[0];

    const [step, setStep] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [submittedApp, setSubmittedApp] = useState(null);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        school_id: defaultSchool?.id || '',
        full_name: profile?.full_name || '',
        age: '',
        marital_status: 'Casado/a',
        spouse_name: '',
        spouse_support: 'Apoya plenamente mi formación',
        country: profile?.country || 'Venezuela',
        state_city: profile?.state_city || '',
        church_network: profile?.church_name || '',
        years_in_ministry: profile?.years_in_ministry || 3,
        ministry_role: profile?.ministry_role || '',
        // 3 Referencias (PDF pág. 17)
        ref_pastor_name: '',
        ref_pastor_phone: '',
        ref_pastor_rel: 'Pastor principal',
        ref_cover_name: '',
        ref_cover_phone: '',
        ref_cover_rel: 'Líder de cobertura',
        ref_personal_name: '',
        ref_personal_phone: '',
        ref_personal_rel: 'Referencia ministerial (no familiar)',
        // Historial y Autovaloración
        calling_essay: '',
        projects_led: '',
        leadership_experience: '',
        crisis_handling: '',
        strengths: '',
        improvement_areas: '',
        expectations: '',
        // Declaración
        unresolved_scandal: false,
        scandal_details: '',
        agrees_to_process: true,
        // Instrumento 1: Autoevaluación de carácter (1-5)
        character_self_eval: INITIAL_CHARACTER,
    });

    const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    const updateCharScore = (key, val) =>
        setForm((prev) => ({
            ...prev,
            character_self_eval: { ...prev.character_self_eval, [key]: Number(val) },
        }));

    const charAverage = useMemo(() => {
        const vals = Object.values(form.character_self_eval);
        const avg = vals.reduce((a, b) => a + Number(b), 0) / vals.length;
        return avg.toFixed(1);
    }, [form.character_self_eval]);

    const wordCount = useMemo(() => {
        return form.calling_essay.trim() ? form.calling_essay.trim().split(/\s+/).length : 0;
    }, [form.calling_essay]);

    if (!user) {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
                <div className="bg-zinc-950 border border-primary/35 rounded-3xl p-8 space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                        <FileCheck2 className="w-7 h-7" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-white">
                        Postulación a Escuelas Avanzadas EFMA
                    </h1>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                        Para iniciar tu postulación a la <strong>Escuela de Formación Apostólica</strong> o a la <strong>Escuela Profética</strong>, primero crea tu cuenta gratuita o inicia sesión para dar seguimiento a tu proceso de evaluación.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                        <Link
                            to="/registro"
                            state={{ from: '/postulacion' }}
                            className="px-7 py-3 rounded-full bg-primary text-dark font-extrabold text-xs uppercase tracking-wider no-underline"
                        >
                            Crear Cuenta
                        </Link>
                        <Link
                            to="/login"
                            state={{ from: '/postulacion' }}
                            className="px-7 py-3 rounded-full border border-zinc-700 text-zinc-200 font-bold text-xs uppercase tracking-wider no-underline"
                        >
                            Ya tengo cuenta
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (submittedApp) {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-16">
                <div className="bg-zinc-950 border border-emerald-500/40 rounded-3xl p-8 text-center space-y-5">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-white">
                        ¡Postulación Enviada con Éxito!
                    </h1>
                    <p className="text-sm text-zinc-300 leading-relaxed">
                        El equipo coordinador de <strong>EFMA</strong> revisará tu historial ministerial, verificará tus referencias y coordinará la entrevista personal (Paso 2 y 3 del proceso oficial).
                    </p>
                    <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-400">
                        Promedio de Autoevaluación de Carácter registrado:{' '}
                        <strong className="text-primary">{charAverage} / 5.0</strong>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                        <Link
                            to="/mi-aprendizaje"
                            className="px-7 py-3 rounded-full bg-primary text-dark font-extrabold text-xs uppercase tracking-wider no-underline"
                        >
                            Ver Estado en Mi Aprendizaje
                        </Link>
                        <Link
                            to="/"
                            className="px-7 py-3 rounded-full border border-zinc-700 text-zinc-200 font-bold text-xs uppercase tracking-wider no-underline"
                        >
                            Explorar Cursos Abiertos
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!form.agrees_to_process) {
            setError('Debes aceptar someterte al proceso de evaluación y formación para postular.');
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                user_id: user.id,
                school_id: form.school_id || defaultSchool?.id,
                full_name: form.full_name,
                age: form.age ? Number(form.age) : null,
                marital_status: form.marital_status,
                spouse_name: form.spouse_name,
                spouse_support: form.spouse_support,
                country: form.country,
                state_city: form.state_city,
                church_network: form.church_network,
                years_in_ministry: Number(form.years_in_ministry) || 0,
                ministry_role: form.ministry_role,
                references_json: [
                    {
                        role: 'Pastor principal',
                        name: form.ref_pastor_name,
                        phone: form.ref_pastor_phone,
                        relation: form.ref_pastor_rel,
                    },
                    {
                        role: 'Líder de cobertura',
                        name: form.ref_cover_name,
                        phone: form.ref_cover_phone,
                        relation: form.ref_cover_rel,
                    },
                    {
                        role: 'Referencia personal (no familiar)',
                        name: form.ref_personal_name,
                        phone: form.ref_personal_phone,
                        relation: form.ref_personal_rel,
                    },
                ],
                calling_essay: form.calling_essay,
                projects_led: form.projects_led,
                leadership_experience: form.leadership_experience,
                crisis_handling: form.crisis_handling,
                strengths: form.strengths,
                improvement_areas: form.improvement_areas,
                expectations: form.expectations,
                unresolved_scandal: form.unresolved_scandal,
                scandal_details: form.scandal_details,
                agrees_to_process: form.agrees_to_process,
                character_self_eval: form.character_self_eval,
            };

            const res = await submitApplication(payload);
            setSubmittedApp(res);
        } catch (err) {
            setError(err?.message || 'No se pudo enviar tu postulación. Intenta nuevamente.');
        } finally {
            setSubmitting(false);
        }
    };

    const steps = [
        { num: 1, label: 'Datos y Escuela' },
        { num: 2, label: '3 Referencias' },
        { num: 3, label: 'Historial y Declaración' },
        { num: 4, label: 'Autoevaluación de Carácter' },
    ];

    return (
        <div className="container mx-auto max-w-4xl px-4 md:px-6 py-10 pb-24">
            <div className="text-center mb-8">
                <span className="text-primary font-bold text-xs uppercase tracking-[0.28em] block mb-2">
                    Modelo Oficial de Admisión EFMA
                </span>
                <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">
                    Postulación a Escuelas de Formación
                </h1>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl mx-auto">
                    Evaluamos carácter, sujeción a liderazgo legítimo y llamado ministerial (mínimo 3 años recomendados en liderazgo activo).
                </p>
            </div>

            {/* Indicador de pasos */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-8">
                {steps.map((s) => (
                    <button
                        key={s.num}
                        type="button"
                        onClick={() => setStep(s.num)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            step === s.num
                                ? 'bg-primary/15 border-primary text-white'
                                : step > s.num
                                ? 'bg-zinc-900 border-emerald-500/40 text-emerald-300'
                                : 'bg-zinc-950 border-zinc-800 text-zinc-500'
                        }`}
                    >
                        <span className="text-[10px] font-bold uppercase tracking-wider block">
                            Paso {s.num}
                        </span>
                        <span className="text-xs font-extrabold">{s.label}</span>
                    </button>
                ))}
            </div>

            {error && (
                <div className="mb-6 p-4 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="bg-zinc-950 border border-zinc-800/90 rounded-3xl p-6 md:p-8 space-y-6"
            >
                {/* PASO 1: DATOS PERSONALES Y ESCUELA */}
                {step === 1 && (
                    <div className="space-y-5">
                        <h2 className="text-lg font-extrabold text-white border-b border-zinc-800 pb-3">
                            1. Escuela y Datos Ministeriales
                        </h2>

                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-2">
                                ¿A qué escuela deseas postular? *
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {restrictedSchools.map((s) => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        onClick={() => updateField('school_id', s.id)}
                                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                                            form.school_id === s.id
                                                ? 'bg-primary/15 border-primary text-white'
                                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                                        }`}
                                    >
                                        <p className="text-sm font-extrabold text-white">{s.title}</p>
                                        <p className="text-[11px] text-zinc-400 mt-1">{s.duration_label}</p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">Nombre completo *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.full_name}
                                    onChange={(e) => updateField('full_name', e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">Edad *</label>
                                <input
                                    type="number"
                                    min={16}
                                    max={99}
                                    required
                                    value={form.age}
                                    onChange={(e) => updateField('age', e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">Estado civil</label>
                                <select
                                    value={form.marital_status}
                                    onChange={(e) => updateField('marital_status', e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                >
                                    <option>Casado/a</option>
                                    <option>Soltero/a</option>
                                    <option>Viudo/a</option>
                                    <option>Divorciado/a</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                    Nombre del cónyuge (si aplica)
                                </label>
                                <input
                                    type="text"
                                    value={form.spouse_name}
                                    onChange={(e) => updateField('spouse_name', e.target.value)}
                                    placeholder="Opcional si es soltero/a"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">País *</label>
                                <select
                                    value={form.country}
                                    onChange={(e) => updateField('country', e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                >
                                    {LATAM_COUNTRIES.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">Ciudad / Estado *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.state_city}
                                    onChange={(e) => updateField('state_city', e.target.value)}
                                    placeholder="Ej. Valencia, Carabobo"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">Iglesia / Red *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.church_network}
                                    onChange={(e) => updateField('church_network', e.target.value)}
                                    placeholder="Nombre de tu congregación o red"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">Años en ministerio *</label>
                                    <input
                                        type="number"
                                        min={0}
                                        max={70}
                                        required
                                        value={form.years_in_ministry}
                                        onChange={(e) => updateField('years_in_ministry', e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">Cargo actual *</label>
                                    <input
                                        type="text"
                                        required
                                        value={form.ministry_role}
                                        onChange={(e) => updateField('ministry_role', e.target.value)}
                                        placeholder="Pastor / Líder"
                                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* PASO 2: 3 REFERENCIAS */}
                {step === 2 && (
                    <div className="space-y-5">
                        <div className="border-b border-zinc-800 pb-3">
                            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                                <UserCheck className="w-5 h-5 text-primary" />
                                2. Referencias Ministeriales (Verificación de Cobertura)
                            </h2>
                            <p className="text-xs text-zinc-400 mt-1">
                                Nuestro equipo contactará a tus referencias para validar carácter, sujeción a autoridad y trayectoria.
                            </p>
                        </div>

                        {[
                            {
                                title: 'Referencia 1: Pastor Principal *',
                                nameKey: 'ref_pastor_name',
                                phoneKey: 'ref_pastor_phone',
                                relKey: 'ref_pastor_rel',
                                required: true,
                            },
                            {
                                title: 'Referencia 2: Líder de Cobertura *',
                                nameKey: 'ref_cover_name',
                                phoneKey: 'ref_cover_phone',
                                relKey: 'ref_cover_rel',
                                required: true,
                            },
                            {
                                title: 'Referencia 3: Referencia Personal (no familiar)',
                                nameKey: 'ref_personal_name',
                                phoneKey: 'ref_personal_phone',
                                relKey: 'ref_personal_rel',
                                required: false,
                            },
                        ].map((ref) => (
                            <div key={ref.nameKey} className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-3">
                                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                                    {ref.title}
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <input
                                        type="text"
                                        required={ref.required}
                                        placeholder="Nombre completo"
                                        value={form[ref.nameKey]}
                                        onChange={(e) => updateField(ref.nameKey, e.target.value)}
                                        className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                    />
                                    <input
                                        type="tel"
                                        required={ref.required}
                                        placeholder="Teléfono / WhatsApp"
                                        value={form[ref.phoneKey]}
                                        onChange={(e) => updateField(ref.phoneKey, e.target.value)}
                                        className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Relación"
                                        value={form[ref.relKey]}
                                        onChange={(e) => updateField(ref.relKey, e.target.value)}
                                        className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* PASO 3: HISTORIAL MINISTERIAL Y DECLARACIÓN */}
                {step === 3 && (
                    <div className="space-y-5">
                        <h2 className="text-lg font-extrabold text-white border-b border-zinc-800 pb-3">
                            3. Historial Ministerial, Autovaloración y Declaración
                        </h2>

                        <div>
                            <div className="flex justify-between mb-1.5">
                                <label className="text-xs font-bold text-zinc-300">
                                    Describe tu llamado ministerial y expectativas (máx. 200 palabras) *
                                </label>
                                <span
                                    className={`text-[11px] font-bold ${
                                        wordCount > 200 ? 'text-rose-400' : 'text-zinc-500'
                                    }`}
                                >
                                    {wordCount} / 200 palabras
                                </span>
                            </div>
                            <textarea
                                rows={4}
                                required
                                value={form.calling_essay}
                                onChange={(e) => updateField('calling_essay', e.target.value)}
                                placeholder="Comparte cómo Dios ha confirmado tu llamado y qué esperas de esta formación..."
                                className="w-full p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                    ¿Qué proyectos u obras has iniciado o liderado?
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.projects_led}
                                    onChange={(e) => updateField('projects_led', e.target.value)}
                                    className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                    ¿Qué experiencia tienes formando otros líderes?
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.leadership_experience}
                                    onChange={(e) => updateField('leadership_experience', e.target.value)}
                                    className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                    ¿Cómo has manejado una crisis o conflicto importante?
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.crisis_handling}
                                    onChange={(e) => updateField('crisis_handling', e.target.value)}
                                    className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                    Principales fortalezas y áreas de mejora
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.strengths}
                                    onChange={(e) => updateField('strengths', e.target.value)}
                                    placeholder="Sé honesto: las áreas de mejora nos ayudan a asignar tu mentoría..."
                                    className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Declaración de integridad */}
                        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-amber-500/30 space-y-3">
                            <p className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                                <ShieldAlert className="w-4 h-4" />
                                Declaración de Transparencia e Integridad
                            </p>

                            <label className="flex items-start gap-2.5 text-xs text-zinc-300 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.unresolved_scandal}
                                    onChange={(e) => updateField('unresolved_scandal', e.target.checked)}
                                    className="mt-0.5 accent-primary"
                                />
                                <span>
                                    Tengo actualmente algún escándalo público o situación ética/financiera/familiar no resuelta que deba declarar.
                                </span>
                            </label>

                            {form.unresolved_scandal && (
                                <textarea
                                    rows={2}
                                    value={form.scandal_details}
                                    onChange={(e) => updateField('scandal_details', e.target.value)}
                                    placeholder="Explica brevemente con transparencia..."
                                    className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:border-primary focus:outline-none"
                                />
                            )}

                            <label className="flex items-start gap-2.5 text-xs text-white font-semibold cursor-pointer">
                                <input
                                    type="checkbox"
                                    required
                                    checked={form.agrees_to_process}
                                    onChange={(e) => updateField('agrees_to_process', e.target.checked)}
                                    className="mt-0.5 accent-primary"
                                />
                                <span>
                                    Declaro que toda la información es veraz y estoy dispuesto/a a someterme con humildad al proceso de evaluación, mentoría y protocolos de EFMA.
                                </span>
                            </label>
                        </div>
                    </div>
                )}

                {/* PASO 4: INSTRUMENTO 1 — AUTOEVALUACIÓN DE CARÁCTER (ESCALA 1–5) */}
                {step === 4 && (
                    <div className="space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                            <div>
                                <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                                    <Sliders className="w-5 h-5 text-primary" />
                                    4. Instrumento 1: Autoevaluación de Carácter (1 a 5)
                                </h2>
                                <p className="text-xs text-zinc-400 mt-1">
                                    Califica con sinceridad cada dimensión: 1 = Débil (necesito trabajarlo) • 5 = Fuerte (probado).
                                </p>
                            </div>
                            <div className="px-4 py-2 rounded-2xl bg-primary/15 border border-primary/35 text-center">
                                <span className="text-lg font-extrabold text-primary">{charAverage}</span>
                                <span className="text-[10px] text-zinc-300 block">Promedio</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {CHARACTER_AREAS.map((area) => {
                                const val = form.character_self_eval[area.key] || 3;
                                return (
                                    <div
                                        key={area.key}
                                        className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-bold text-white">{area.label}</span>
                                            <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary font-extrabold text-xs">
                                                {val} / 5
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-zinc-400">{area.desc}</p>
                                        <input
                                            type="range"
                                            min={1}
                                            max={5}
                                            step={1}
                                            value={val}
                                            onChange={(e) => updateCharScore(area.key, e.target.value)}
                                            className="w-full accent-[#D4AF37] cursor-pointer"
                                        />
                                        <div className="flex justify-between text-[10px] text-zinc-500">
                                            <span>1 (Débil)</span>
                                            <span>3 (En proceso)</span>
                                            <span>5 (Fuerte)</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Controles de navegación entre pasos */}
                <div className="pt-5 border-t border-zinc-800 flex items-center justify-between gap-3">
                    {step > 1 ? (
                        <button
                            type="button"
                            onClick={() => setStep((s) => s - 1)}
                            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-zinc-700 text-zinc-200 hover:border-primary text-xs font-bold cursor-pointer"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            Anterior
                        </button>
                    ) : (
                        <div />
                    )}

                    {step < 4 ? (
                        <button
                            type="button"
                            onClick={() => setStep((s) => s + 1)}
                            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                        >
                            Siguiente Paso
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-primary/20 cursor-pointer disabled:opacity-60"
                        >
                            <FileCheck2 className="w-4 h-4" />
                            {submitting ? 'Enviando Postulación...' : 'Enviar Postulación Oficial'}
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}
