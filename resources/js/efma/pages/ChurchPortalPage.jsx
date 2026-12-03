import React, { useEffect, useState } from 'react';
import {
    Church,
    Users,
    KeyRound,
    PlusCircle,
    Copy,
    CheckCircle2,
    Share2,
    BookOpen,
    Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    fetchUserChurches,
    joinChurchByCode,
    registerChurch,
    fetchChurchTeamProgress,
} from '../lib/api';
import { LATAM_COUNTRIES } from '../lib/i18n';

export default function ChurchPortalPage() {
    const { user, profile } = useAuth();
    const [memberships, setMemberships] = useState([]);
    const [activeChurch, setActiveChurch] = useState(null);
    const [team, setTeam] = useState([]);
    const [loading, setLoading] = useState(true);

    // Formularios
    const [inviteCode, setInviteCode] = useState('');
    const [joinError, setJoinError] = useState('');
    const [joinSuccess, setJoinSuccess] = useState('');
    const [joining, setJoining] = useState(false);

    const [showCreate, setShowCreate] = useState(false);
    const [createForm, setCreateForm] = useState({
        name: profile?.church_name || '',
        pastor_name: profile?.full_name || '',
        country: profile?.country || 'Venezuela',
        state_city: profile?.state_city || '',
        affiliation_type: 'afiliada',
    });
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [copiedCode, setCopiedCode] = useState('');

    const loadData = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const list = await fetchUserChurches(user.id);
            setMemberships(list);
            if (list.length > 0) {
                const primary = list[0];
                setActiveChurch(primary);
                const tData = await fetchChurchTeamProgress(primary.church_id);
                setTeam(tData);
            } else {
                setActiveChurch(null);
                setTeam([]);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]);

    const handleSelectChurch = async (membership) => {
        setActiveChurch(membership);
        const tData = await fetchChurchTeamProgress(membership.church_id);
        setTeam(tData);
    };

    const handleJoin = async (e) => {
        e.preventDefault();
        setJoinError('');
        setJoinSuccess('');
        setJoining(true);
        try {
            const res = await joinChurchByCode(inviteCode, user.id);
            setJoinSuccess(`¡Te uniste a ${res.church_name} correctamente!`);
            setInviteCode('');
            await loadData();
        } catch (err) {
            setJoinError(err?.message || 'No se pudo validar el código de iglesia.');
        } finally {
            setJoining(false);
        }
    };

    const handleCreateChurch = async (e) => {
        e.preventDefault();
        setCreateError('');
        setCreating(true);
        try {
            await registerChurch(createForm, user.id);
            setShowCreate(false);
            await loadData();
        } catch (err) {
            setCreateError(err?.message || 'No se pudo registrar la iglesia.');
        } finally {
            setCreating(false);
        }
    };

    const handleCopy = (code) => {
        navigator.clipboard?.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(''), 2200);
    };

    const buildWhatsAppLink = (church) => {
        const msg = `¡Hola! Te invito a unirte al equipo de formación de *${church.name}* en la Academia Online *EFMA (FENAV)*.\n\n1. Crea tu cuenta gratis en ${window.location.origin}/efma/registro\n2. Entra a "Mi Iglesia" y coloca nuestro código de congregación: *${church.invite_code}*`;
        return `https://wa.me/?text=${encodeURIComponent(msg)}`;
    };

    return (
        <div className="container mx-auto max-w-7xl px-4 md:px-6 py-10 pb-24 space-y-8">
            {/* Cabecera */}
            <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-black border border-primary/30 rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-primary">
                        <Church className="w-4 h-4" />
                        EFMA para Iglesias • Equipos Ministeriales
                    </span>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                        Portal de Iglesias y Redes Regionales
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        Conecta a todo el cuerpo de líderes de tu iglesia con un solo código de invitación, comparte rutas de estudio y haz seguimiento real al avance de tu congregación en Venezuela y Latinoamérica.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowCreate((v) => !v)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold text-xs uppercase tracking-wider shrink-0 cursor-pointer hover:scale-105 transition-all"
                >
                    <PlusCircle className="w-4 h-4" />
                    {showCreate ? 'Cerrar Registro' : 'Registrar Mi Iglesia'}
                </button>
            </div>

            {/* Formulario Registrar Nueva Iglesia */}
            {showCreate && (
                <form
                    onSubmit={handleCreateChurch}
                    className="bg-zinc-950 border border-primary/40 rounded-3xl p-6 md:p-8 space-y-5"
                >
                    <div className="border-b border-zinc-800 pb-3">
                        <h2 className="text-lg font-extrabold text-white">
                            Registrar Congregación o Red en EFMA
                        </h2>
                        <p className="text-xs text-zinc-400 mt-1">
                            Al registrarla se generará automáticamente un código único de invitación con 25 cupos iniciales para tu equipo.
                        </p>
                    </div>

                    {createError && (
                        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
                            {createError}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Nombre de la Iglesia o Ministerio *
                            </label>
                            <input
                                type="text"
                                required
                                value={createForm.name}
                                onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))}
                                placeholder="Ej. Iglesia Cristiana Nuevo Pacto"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Pastor Titular / Director *
                            </label>
                            <input
                                type="text"
                                required
                                value={createForm.pastor_name}
                                onChange={(e) => setCreateForm((p) => ({ ...p, pastor_name: e.target.value }))}
                                placeholder="Nombre del pastor principal"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">País *</label>
                            <select
                                value={createForm.country}
                                onChange={(e) => setCreateForm((p) => ({ ...p, country: e.target.value }))}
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
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Ciudad / Estado *
                            </label>
                            <input
                                type="text"
                                required
                                value={createForm.state_city}
                                onChange={(e) => setCreateForm((p) => ({ ...p, state_city: e.target.value }))}
                                placeholder="Ej. Maracaibo, Zulia"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Relación con FENAV
                            </label>
                            <select
                                value={createForm.affiliation_type}
                                onChange={(e) => setCreateForm((p) => ({ ...p, affiliation_type: e.target.value }))}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-primary focus:outline-none"
                            >
                                <option value="afiliada">Iglesia Afiliada FENAV</option>
                                <option value="hija">Iglesia Hija (Bajo Cobertura FENAV)</option>
                                <option value="externa">Iglesia Aliada / Externa (Venezuela o LATAM)</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setShowCreate(false)}
                            className="px-5 py-2.5 rounded-xl border border-zinc-700 text-xs font-bold text-zinc-300 cursor-pointer"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={creating}
                            className="px-6 py-2.5 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                        >
                            {creating ? 'Registrando...' : 'Crear Iglesia y Generar Código'}
                        </button>
                    </div>
                </form>
            )}

            {/* Tarjeta Unirse con Código */}
            <div className="bg-zinc-950 border border-zinc-800/90 rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="space-y-1">
                    <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-primary" />
                        ¿Tienes un código de invitación de tu iglesia?
                    </h2>
                    <p className="text-xs text-zinc-400">
                        Ingrésalo aquí para vincularte a tu congregación (ejemplos FENAV: <code className="text-primary">FENAV-MONTESION</code> o <code className="text-primary">EFMA-LATAM2026</code>).
                    </p>
                </div>

                <form onSubmit={handleJoin} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
                    <input
                        type="text"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                        placeholder="Ej. FENAV-MONTESION"
                        className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white font-mono uppercase focus:border-primary focus:outline-none sm:w-60"
                    />
                    <button
                        type="submit"
                        disabled={joining || !inviteCode.trim()}
                        className="px-5 py-2.5 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
                    >
                        {joining ? 'Validando...' : 'Unirme'}
                    </button>
                </form>
            </div>

            {joinError && (
                <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
                    {joinError}
                </div>
            )}
            {joinSuccess && (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    {joinSuccess}
                </div>
            )}

            {/* Panel de la Iglesia Activa */}
            {loading ? (
                <div className="text-center py-12 text-sm text-zinc-400">Cargando datos de tu congregación...</div>
            ) : !activeChurch ? (
                <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-10 text-center space-y-3">
                    <Sparkles className="w-8 h-8 text-primary mx-auto" />
                    <h3 className="text-lg font-extrabold text-white">Aún no estás vinculado a ninguna iglesia</h3>
                    <p className="text-xs text-zinc-400 max-w-md mx-auto">
                        Ingresa el código de tu congregación arriba o registra tu propia iglesia como Pastor Titular para invitar a tus líderes.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {memberships.length > 1 && (
                        <div className="flex flex-wrap gap-2">
                            {memberships.map((m) => (
                                <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => handleSelectChurch(m)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                                        activeChurch.id === m.id
                                            ? 'bg-primary text-dark border-primary'
                                            : 'bg-zinc-950 text-zinc-300 border-zinc-800'
                                    }`}
                                >
                                    {m.churches.name}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Tarjeta Principal de Congregación */}
                    <div className="bg-zinc-950 border border-primary/35 rounded-3xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                        <div className="lg:col-span-7 space-y-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/30">
                                {activeChurch.churches.affiliation_type === 'afiliada'
                                    ? 'Iglesia Afiliada FENAV'
                                    : activeChurch.churches.affiliation_type === 'hija'
                                    ? 'Iglesia Hija (Bajo Cobertura)'
                                    : 'Iglesia Aliada LATAM'}
                            </span>
                            <h2 className="text-2xl font-extrabold text-white">
                                {activeChurch.churches.name}
                            </h2>
                            <p className="text-xs text-zinc-400">
                                Pastor / Dirección: <strong className="text-zinc-200">{activeChurch.churches.pastor_name}</strong> • {activeChurch.churches.state_city}, {activeChurch.churches.country}
                            </p>
                        </div>

                        <div className="lg:col-span-5 bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 space-y-3">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-zinc-400 font-semibold">Código de Invitación:</span>
                                <span className="text-zinc-400">
                                    Cupos: <strong className="text-primary">{team.length} / {activeChurch.churches.seat_limit}</strong>
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <code className="flex-1 px-3.5 py-2.5 rounded-xl bg-black border border-primary/30 text-primary font-mono font-extrabold text-sm tracking-wider text-center">
                                    {activeChurch.churches.invite_code}
                                </code>
                                <button
                                    type="button"
                                    onClick={() => handleCopy(activeChurch.churches.invite_code)}
                                    className="px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Copy className="w-3.5 h-3.5" />
                                    {copiedCode === activeChurch.churches.invite_code ? '¡Copiado!' : 'Copiar'}
                                </button>
                            </div>

                            <a
                                href={buildWhatsAppLink(activeChurch.churches)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30 font-bold text-xs no-underline transition-colors"
                            >
                                <Share2 className="w-4 h-4" />
                                Compartir Invitación por WhatsApp
                            </a>
                        </div>
                    </div>

                    {/* Tabla de Equipo y Avance */}
                    <div className="bg-zinc-950 border border-zinc-800/90 rounded-3xl overflow-hidden">
                        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                                <Users className="w-4 h-4 text-primary" />
                                Líderes en Formación ({team.length})
                            </h3>
                            <span className="text-xs text-zinc-400">
                                Ordenado por clases completadas
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-zinc-900/70 text-zinc-400 uppercase tracking-wider text-[10px]">
                                    <tr>
                                        <th className="px-6 py-3.5">Líder / Miembro</th>
                                        <th className="px-6 py-3.5">Función Ministerial</th>
                                        <th className="px-6 py-3.5">Rol en Campus</th>
                                        <th className="px-6 py-3.5 text-right">Clases Completadas</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800/70">
                                    {team.map((member) => (
                                        <tr key={member.user_id} className="hover:bg-zinc-900/40">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-white">{member.full_name}</p>
                                                <p className="text-[11px] text-zinc-500">{member.email}</p>
                                            </td>
                                            <td className="px-6 py-4 text-zinc-300">
                                                {member.ministry_role || 'Líder local'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                        member.role_in_church === 'pastor_admin'
                                                            ? 'bg-primary/20 text-primary'
                                                            : 'bg-zinc-800 text-zinc-300'
                                                    }`}
                                                >
                                                    {member.role_in_church === 'pastor_admin'
                                                        ? 'Pastor Admin'
                                                        : 'Miembro'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="inline-flex items-center gap-1.5 font-extrabold text-primary">
                                                    <BookOpen className="w-3.5 h-3.5" />
                                                    {member.completed_lessons}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
