import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Award, Search, CheckCircle2, XCircle } from 'lucide-react';
import { verifyCertificateCode } from '../lib/api';

export default function CertificateVerifyPage() {
    const { code: urlCode } = useParams();
    const [code, setCode] = useState(urlCode || '');
    const [result, setResult] = useState(null);
    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);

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
            runSearch(urlCode);
        }
    }, [urlCode]);

    const handleSubmit = (e) => {
        e.preventDefault();
        runSearch(code);
    };

    return (
        <div className="container mx-auto max-w-2xl px-4 py-14 pb-24">
            <div className="bg-zinc-950 border border-primary/35 rounded-3xl p-7 md:p-10 text-center space-y-6 shadow-2xl">
                <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/40 text-primary flex items-center justify-center mx-auto">
                    <Award className="w-8 h-8" />
                </div>

                <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary">
                        Registro Oficial FENAV • EFMA
                    </span>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
                        Verificación de Certificados
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-2">
                        Ingresa el código único impreso en el certificado para confirmar su autenticidad y nivel ministerial acreditado.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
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

                {searched && !loading && (
                    result ? (
                        <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 text-left space-y-3">
                            <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-xs uppercase tracking-wider">
                                <CheckCircle2 className="w-4 h-4" />
                                Certificado Auténtico y Vigente
                            </div>
                            <div className="space-y-1">
                                <p className="text-lg font-extrabold text-white">{result.recipient_name}</p>
                                <p className="text-sm text-primary font-bold">{result.title}</p>
                                <p className="text-xs text-zinc-300">{result.certification_level}</p>
                            </div>
                            <div className="pt-3 border-t border-emerald-500/20 flex items-center justify-between text-[11px] text-zinc-400">
                                <span>Código: <strong className="text-white font-mono">{result.verification_code}</strong></span>
                                <span>Emitido: {new Date(result.issued_at).toLocaleDateString()}</span>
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
        </div>
    );
}
