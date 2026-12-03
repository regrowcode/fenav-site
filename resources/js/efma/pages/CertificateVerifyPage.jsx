import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Award, Search, CheckCircle2, XCircle, Printer, Share2, ShieldCheck } from 'lucide-react';
import { verifyCertificateCode } from '../lib/api';
import { getEfmaConfig } from '../lib/supabase';

export default function CertificateVerifyPage() {
    const { code: urlCode } = useParams();
    const [code, setCode] = useState(urlCode || '');
    const [result, setResult] = useState(null);
    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);

    const runSearch = async (targetCode) => {
        if (!targetCode.trim()) return;
        setLoading(true);
        setSearched(true);
        try {
            const data = await verifyCertificateCode(targetCode);
            setResult(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (urlCode) {
            setCode(urlCode.toUpperCase());
            runSearch(urlCode);
        }
    }, [urlCode]);

    const handleSubmit = (e) => {
        e.preventDefault();
        runSearch(code);
    };

    const { basePath } = getEfmaConfig();
    const verifyUrl = result
        ? `${window.location.origin}${basePath}/certificados/${result.verification_code}`
        : '';

    const qrImageUrl = verifyUrl
        ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=6&color=0A0A0A&bgcolor=FFFFFF&data=${encodeURIComponent(verifyUrl)}`
        : '';

    const handleCopyLink = () => {
        if (!verifyUrl) return;
        navigator.clipboard?.writeText(verifyUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2200);
    };

    return (
        <div className="container mx-auto max-w-4xl px-4 py-12 pb-24 space-y-8">
            {/* Buscador (oculto al imprimir) */}
            <div className="efma-no-print bg-zinc-950 border border-primary/35 rounded-3xl p-7 md:p-9 text-center space-y-5 shadow-2xl">
                <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/40 text-primary flex items-center justify-center mx-auto">
                    <Award className="w-7 h-7" />
                </div>

                <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary">
                        Registro Oficial FENAV • EFMA
                    </span>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
                        Verificación y Descarga de Certificados
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-2 max-w-xl mx-auto">
                        Ingresa el código único del certificado para confirmar su autenticidad o imprimir el diploma oficial con código QR verificable.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 max-w-xl mx-auto">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                            placeholder="Ej. EFMA-2026-DEMO"
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white font-mono uppercase focus:border-primary focus:outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-3 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                    >
                        {loading ? 'Buscando...' : 'Verificar'}
                    </button>
                </form>
            </div>

            {/* Resultado y Diploma Oficial Imprimible */}
            {searched && !loading && (
                result ? (
                    <div className="space-y-4">
                        {/* Barra de estado y acciones */}
                        <div className="efma-no-print flex flex-wrap items-center justify-between gap-3 bg-emerald-500/10 border border-emerald-500/35 rounded-2xl p-4">
                            <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-xs uppercase tracking-wider">
                                <CheckCircle2 className="w-4 h-4" />
                                Certificado Auténtico y Vigente en FENAV
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={handleCopyLink}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-primary text-xs font-bold text-zinc-200 cursor-pointer"
                                >
                                    <Share2 className="w-3.5 h-3.5" />
                                    {copiedLink ? '¡Enlace copiado!' : 'Copiar enlace verificable'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                                >
                                    <Printer className="w-3.5 h-3.5" />
                                    Imprimir / Guardar PDF
                                </button>
                            </div>
                        </div>

                        {/* DIPLOMA OFICIAL EFMA - FENAV */}
                        <div
                            id="efma-printable-certificate"
                            className="efma-keep-dark relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0A0A0A] via-[#12100b] to-[#0A0A0A] border-2 border-primary p-8 md:p-14 shadow-[0_25px_70px_rgba(212,175,55,0.2)] text-center"
                        >
                            {/* Marco decorativo interior */}
                            <div className="absolute inset-4 rounded-2xl border border-primary/35 pointer-events-none" />
                            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
                            <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

                            <div className="relative z-10 space-y-6">
                                {/* Encabezado institucional */}
                                <div className="space-y-2">
                                    <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-primary/15 border border-primary/40 text-primary text-[11px] font-bold uppercase tracking-[0.3em]">
                                        <ShieldCheck className="w-3.5 h-3.5" />
                                        Federación Nacional de Avivamiento • FENAV
                                    </div>
                                    <h2 className="text-xs sm:text-sm font-bold uppercase tracking-[0.35em] text-zinc-400 pt-2">
                                        Escuela de Formación Ministerial (EFMA)
                                    </h2>
                                    <p className="text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary via-yellow-200 to-primary tracking-tight">
                                        CERTIFICADO DE ACREDITACIÓN
                                    </p>
                                </div>

                                <div className="h-[1px] w-40 bg-gradient-to-r from-transparent via-primary to-transparent mx-auto" />

                                {/* Nombre del graduado */}
                                <div className="space-y-2 py-2">
                                    <p className="text-xs uppercase tracking-[0.25em] text-zinc-400">
                                        Se otorga el presente reconocimiento a
                                    </p>
                                    <p className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                                        {result.recipient_name}
                                    </p>
                                </div>

                                {/* Programa y nivel */}
                                <div className="max-w-2xl mx-auto space-y-2">
                                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                                        Por haber completado satisfactoriamente los requisitos académicos, prácticos y de evaluación de carácter correspondientes al programa:
                                    </p>
                                    <p className="text-lg sm:text-2xl font-extrabold text-primary">
                                        {result.title}
                                    </p>
                                    <span className="inline-block px-4 py-1.5 rounded-full bg-zinc-900 border border-primary/40 text-xs font-bold text-yellow-200">
                                        {result.certification_level}
                                    </span>
                                </div>

                                {/* Firmas + QR de verificación */}
                                <div className="pt-8 mt-6 border-t border-zinc-800/90 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
                                    <div className="text-center space-y-1">
                                        <div className="h-[1px] w-40 bg-zinc-700 mx-auto mb-2" />
                                        <p className="text-xs font-bold text-white">Dirección Nacional FENAV</p>
                                        <p className="text-[10px] text-zinc-400 uppercase tracking-wider">
                                            Venezuela & Latinoamérica
                                        </p>
                                    </div>

                                    <div className="flex flex-col items-center justify-center">
                                        <div className="p-2 bg-white rounded-xl shadow-lg border border-primary/50">
                                            <img
                                                src={qrImageUrl}
                                                alt={`QR ${result.verification_code}`}
                                                className="w-24 h-24 object-contain"
                                            />
                                        </div>
                                        <span className="text-[10px] font-mono font-bold text-primary mt-2">
                                            {result.verification_code}
                                        </span>
                                    </div>

                                    <div className="text-center space-y-1">
                                        <div className="h-[1px] w-40 bg-zinc-700 mx-auto mb-2" />
                                        <p className="text-xs font-bold text-white">Coordinación Académica EFMA</p>
                                        <p className="text-[10px] text-zinc-400 uppercase tracking-wider">
                                            Emitido: {new Date(result.issued_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center gap-2 text-xs text-rose-200">
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>No se encontró ningún certificado registrado con ese código.</span>
                    </div>
                )
            )}
        </div>
    );
}
