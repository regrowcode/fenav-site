import React, { useEffect, useState } from 'react';
import {
    HeartHandshake,
    Smartphone,
    Globe2,
    CheckCircle2,
    Clock,
    XCircle,
    Copy,
    Upload,
    MessageCircle,
    Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getEfmaConfig } from '../lib/supabase';
import {
    fetchUserPayments,
    createPaymentReport,
    uploadPortfolioFile,
} from '../lib/api';

const PAYMENT_STATUS = {
    pending: { label: 'Pendiente de Verificación', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30', icon: Clock },
    verified: { label: 'Verificado ✓', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', icon: CheckCircle2 },
    rejected: { label: 'Observado / Rechazado', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30', icon: XCircle },
};

export default function ContributionsPage() {
    const { user, profile } = useAuth();
    const { pagosConfig } = getEfmaConfig();
    const pagoMovil = pagosConfig?.pago_movil || {
        banco: 'Banesco (0134)',
        telefono: '0414-555-0000',
        rif: 'J-12345678-9',
        titular: 'Federación Nacional de Avivamiento FENAV',
        whatsapp_reporte: '584145550000',
    };

    const [reports, setReports] = useState([]);
    const [copied, setCopied] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [receiptFile, setReceiptFile] = useState(null);

    const [form, setForm] = useState({
        plan_type: 'individual_monthly',
        method: 'pago_movil',
        amount_usd: '5',
        amount_ves: '',
        reference_number: '',
        notes: '',
    });

    const loadReports = async () => {
        if (!user) return;
        const data = await fetchUserPayments(user.id);
        setReports(data);
    };

    useEffect(() => {
        loadReports();
    }, [user]);

    const handleCopy = (label, text) => {
        navigator.clipboard?.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(''), 2000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);
        try {
            let receipt_url = '';
            if (receiptFile) {
                receipt_url = await uploadPortfolioFile(user.id, receiptFile);
            }
            await createPaymentReport({
                user_id: user.id,
                plan_type: form.plan_type,
                method: form.method,
                amount_usd: Number(form.amount_usd) || 0,
                amount_ves: Number(form.amount_ves) || 0,
                reference_number: form.reference_number.trim(),
                receipt_url,
                notes: form.notes.trim(),
            });
            setSuccess('¡Reporte de aporte registrado! Tesorería EFMA lo verificará a la brevedad.');
            setForm((p) => ({ ...p, reference_number: '', notes: '', amount_ves: '' }));
            setReceiptFile(null);
            await loadReports();
        } catch (err) {
            setError(err?.message || 'No se pudo registrar el reporte de aporte.');
        } finally {
            setSubmitting(false);
        }
    };

    const whatsappUrl = `https://wa.me/${pagoMovil.whatsapp_reporte || '584145550000'}?text=${encodeURIComponent(
        `Hola equipo FENAV/EFMA, reporto mi aporte para la Academia Online.\nNombre: ${profile?.full_name || user?.email}\nIglesia: ${profile?.church_name || '—'}\nMétodo: ${form.method}\nReferencia: ${form.reference_number || '[Pendiente]'}`
    )}`;

    return (
        <div className="container mx-auto max-w-6xl px-4 md:px-6 py-10 pb-24 space-y-8">
            {/* Cabecera */}
            <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-black border border-primary/30 rounded-3xl p-6 md:p-8 space-y-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-primary">
                    <HeartHandshake className="w-4 h-4" />
                    Sostenibilidad Local • Venezuela & LATAM
                </span>
                <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                    Aportes, Becas y Planes para Iglesias
                </h1>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl leading-relaxed">
                    Siguiendo la filosofía de EFMA, las rutas abiertas de la <strong>Fase Piloto "Semilla"</strong> son gratuitas. Las cuotas simbólicas (\$5–\$10/mes o equivalente en bolívares) y los aportes por congregación sostienen la producción de materiales, becas para zonas vulnerables y mentoría en toda Venezuela y Latinoamérica.
                </p>
            </div>

            {/* Planes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                    {
                        id: 'scholarship',
                        tag: 'Fase Piloto / Beca',
                        title: 'Beca Ministerial EFMA',
                        price: '$0 / mes',
                        desc: 'Para líderes en formación en zonas vulnerables o iglesias hijas bajo cobertura FENAV.',
                        features: ['Acceso a rutas abiertas', 'Guías PDF descargables', 'Postulación a beca total'],
                    },
                    {
                        id: 'individual_monthly',
                        tag: 'Sostenibilidad Individual',
                        title: 'Cuota Simbólica Líder',
                        price: '$5 – $10 / mes',
                        desc: 'O equivalente en bolívares según capacidad. Sostiene plataforma, grabaciones y mentoría.',
                        features: ['Escuelas Apostólica y Profética', 'Revisión de proyectos y portafolio', 'Certificación oficial con QR'],
                        highlight: true,
                    },
                    {
                        id: 'church_pack',
                        tag: 'Platzi para Iglesias',
                        title: 'Plan Iglesia / Red',
                        price: '$25 – $50 / mes',
                        desc: 'Equipa de 25 a 50+ líderes de tu congregación con panel pastoral de seguimiento.',
                        features: ['Código único de congregación', 'Seguimiento de avance del equipo', 'Descuento especial iglesias FENAV'],
                    },
                ].map((plan) => (
                    <div
                        key={plan.id}
                        className={`rounded-3xl p-6 border flex flex-col justify-between gap-5 ${
                            plan.highlight
                                ? 'bg-zinc-900 border-primary shadow-[0_0_30px_rgba(212,175,55,0.14)]'
                                : 'bg-zinc-950 border-zinc-800/90'
                        }`}
                    >
                        <div className="space-y-3">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/30">
                                <Sparkles className="w-3 h-3" />
                                {plan.tag}
                            </span>
                            <h3 className="text-lg font-extrabold text-white">{plan.title}</h3>
                            <p className="text-2xl font-extrabold text-primary">{plan.price}</p>
                            <p className="text-xs text-zinc-400 leading-relaxed">{plan.desc}</p>
                            <ul className="space-y-2 pt-2">
                                {plan.features.map((f, i) => (
                                    <li key={i} className="flex items-center gap-2 text-xs text-zinc-300">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                                        <span>{f}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                setForm((p) => ({
                                    ...p,
                                    plan_type: plan.id,
                                    amount_usd: plan.id === 'scholarship' ? '0' : plan.id === 'church_pack' ? '25' : '5',
                                }))
                            }
                            className={`w-full py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-all ${
                                form.plan_type === plan.id
                                    ? 'bg-primary text-dark'
                                    : 'bg-zinc-900 border border-zinc-700 text-zinc-200 hover:border-primary'
                            }`}
                        >
                            {form.plan_type === plan.id ? 'Seleccionado ✓' : 'Elegir este plan'}
                        </button>
                    </div>
                ))}
            </div>

            {/* Datos de Pago + Formulario de Reporte */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Columna Izquierda: Métodos Oficiales */}
                <div className="lg:col-span-5 space-y-5">
                    <div className="bg-zinc-950 border border-primary/35 rounded-3xl p-6 space-y-4">
                        <div className="flex items-center gap-2.5 text-primary">
                            <Smartphone className="w-5 h-5" />
                            <h2 className="text-base font-extrabold text-white">
                                Pago Móvil (Venezuela)
                            </h2>
                        </div>

                        <div className="space-y-2.5 text-xs">
                            {[
                                { label: 'Banco', val: pagoMovil.banco },
                                { label: 'RIF / Cédula', val: pagoMovil.rif },
                                { label: 'Teléfono', val: pagoMovil.telefono },
                                { label: 'Titular', val: pagoMovil.titular },
                            ].map((row) => (
                                <div
                                    key={row.label}
                                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-zinc-900 border border-zinc-800"
                                >
                                    <div>
                                        <span className="text-[10px] uppercase text-zinc-500 block">{row.label}</span>
                                        <span className="font-bold text-white">{row.val}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleCopy(row.label, row.val)}
                                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer"
                                        title="Copiar"
                                    >
                                        {copied === row.label ? (
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                        ) : (
                                            <Copy className="w-3.5 h-3.5" />
                                        )}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-3">
                        <div className="flex items-center gap-2.5 text-primary">
                            <Globe2 className="w-5 h-5" />
                            <h2 className="text-base font-extrabold text-white">
                                Pagos Internacionales (LATAM & Diáspora)
                            </h2>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Para iglesias y estudiantes fuera de Venezuela aceptamos <strong className="text-white">Zelle</strong> y <strong className="text-white">Binance Pay (USDT)</strong>. Solicita los datos actualizados de tesorería por WhatsApp oficial y reporta tu referencia aquí.
                        </p>
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs no-underline hover:bg-emerald-500/30 transition-colors"
                        >
                            <MessageCircle className="w-4 h-4" />
                            Consultar / Confirmar por WhatsApp
                        </a>
                    </div>
                </div>

                {/* Columna Derecha: Formulario de Reporte */}
                <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-7 bg-zinc-950 border border-zinc-800/90 rounded-3xl p-6 md:p-7 space-y-4"
                >
                    <h2 className="text-lg font-extrabold text-white border-b border-zinc-800 pb-3">
                        Reportar Aporte o Solicitud de Beca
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">Tipo de Plan</label>
                            <select
                                value={form.plan_type}
                                onChange={(e) => setForm((p) => ({ ...p, plan_type: e.target.value }))}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            >
                                <option value="individual_monthly">Cuota Simbólica Individual ($5-$10)</option>
                                <option value="church_pack">Plan Iglesia / Red Ministerial</option>
                                <option value="scholarship">Solicitud de Beca EFMA</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">Método</label>
                            <select
                                value={form.method}
                                onChange={(e) => setForm((p) => ({ ...p, method: e.target.value }))}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            >
                                <option value="pago_movil">Pago Móvil (Venezuela)</option>
                                <option value="zelle">Zelle (USD)</option>
                                <option value="binance">Binance Pay (USDT)</option>
                                <option value="transferencia">Transferencia Bancaria</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">Monto USD</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.amount_usd}
                                onChange={(e) => setForm((p) => ({ ...p, amount_usd: e.target.value }))}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Monto en Bolívares (si aplica)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.amount_ves}
                                onChange={(e) => setForm((p) => ({ ...p, amount_ves: e.target.value }))}
                                placeholder="Opcional"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                            Número de Referencia (o "BECA" si solicitas beca) *
                        </label>
                        <input
                            type="text"
                            required
                            value={form.reference_number}
                            onChange={(e) => setForm((p) => ({ ...p, reference_number: e.target.value }))}
                            placeholder="Ej. 00482910 o BECA-IGLESIA"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white font-mono focus:border-primary focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                            Captura / Comprobante de Pago (Opcional)
                        </label>
                        <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-dashed border-zinc-700 hover:border-primary text-xs text-zinc-300 cursor-pointer">
                            <Upload className="w-4 h-4 text-primary shrink-0" />
                            <span className="truncate">
                                {receiptFile ? receiptFile.name : 'Subir imagen o PDF del comprobante...'}
                            </span>
                            <input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                                className="hidden"
                            />
                        </label>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                            Observaciones / Nombre de la Iglesia
                        </label>
                        <textarea
                            rows={2}
                            value={form.notes}
                            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                            placeholder="Ej. Mes de Mayo — Iglesia Monte Sión"
                            className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold uppercase text-xs tracking-wider cursor-pointer disabled:opacity-60"
                    >
                        {submitting ? 'Enviando reporte...' : 'Registrar Reporte de Aporte'}
                    </button>
                </form>
            </div>

            {/* Historial de Reportes */}
            {reports.length > 0 && (
                <div className="bg-zinc-950 border border-zinc-800/90 rounded-3xl p-6 space-y-4">
                    <h2 className="text-base font-extrabold text-white">Mis Reportes de Aportes</h2>
                    <div className="space-y-2.5">
                        {reports.map((rep) => {
                            const st = PAYMENT_STATUS[rep.status] || PAYMENT_STATUS.pending;
                            const StIcon = st.icon;
                            return (
                                <div
                                    key={rep.id}
                                    className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            Ref: <span className="font-mono text-primary">{rep.reference_number}</span> • ${rep.amount_usd} USD
                                            {rep.amount_ves > 0 ? ` (${rep.amount_ves} Bs)` : ''}
                                        </p>
                                        <p className="text-xs text-zinc-400">
                                            {rep.method.toUpperCase()} • {new Date(rep.created_at).toLocaleDateString()} {rep.notes ? `• ${rep.notes}` : ''}
                                        </p>
                                    </div>
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${st.cls}`}>
                                        <StIcon className="w-3.5 h-3.5" />
                                        {st.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
