import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, Lock, User, MapPin, Church, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LATAM_COUNTRIES } from '../lib/i18n';

export default function AuthPage({ mode = 'login' }) {
    const { signIn, signUp, signInWithGoogle, resetPassword, demoQuickLogin, isSupabaseConfigured } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const redirectTo = location.state?.from || '/mi-aprendizaje';

    const [activeMode, setActiveMode] = useState(mode);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [country, setCountry] = useState('Venezuela');
    const [stateCity, setStateCity] = useState('');
    const [churchName, setChurchName] = useState('');
    const [ministryRole, setMinistryRole] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setSubmitting(true);

        try {
            if (activeMode === 'login') {
                await signIn({ email, password });
                navigate(redirectTo, { replace: true });
            } else if (activeMode === 'register') {
                const res = await signUp({
                    email,
                    password,
                    fullName,
                    country,
                    stateCity,
                    churchName,
                    ministryRole,
                });
                if (res.needsConfirmation) {
                    setSuccessMsg(
                        '¡Cuenta creada! Revisa tu correo electrónico para confirmar tu dirección y luego inicia sesión.'
                    );
                } else {
                    navigate(redirectTo, { replace: true });
                }
            } else if (activeMode === 'recover') {
                await resetPassword(email);
                setSuccessMsg('Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.');
            }
        } catch (err) {
            setError(err?.message || 'Ocurrió un error al autenticar. Verifica tus datos.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDemo = async (role) => {
        await demoQuickLogin(role);
        navigate(role === 'admin' ? '/admin' : redirectTo, { replace: true });
    };

    return (
        <div className="container mx-auto max-w-xl px-4 py-12 md:py-16">
            <div className="bg-zinc-950 border border-primary/30 rounded-3xl p-6 md:p-8 shadow-2xl">
                {/* Header */}
                <div className="text-center mb-7">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-yellow-600 text-dark flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary/20">
                        <GraduationCap className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-white">
                        {activeMode === 'login'
                            ? 'Ingresa a EFMA'
                            : activeMode === 'register'
                            ? 'Crea tu Cuenta Ministerial'
                            : 'Recuperar Contraseña'}
                    </h1>
                    <p className="text-xs text-zinc-400 mt-1">
                        Academia Online de Formación Ministerial • Venezuela & Latinoamérica
                    </p>
                </div>

                {/* Selector Login / Registro */}
                {activeMode !== 'recover' && (
                    <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900 rounded-xl mb-6">
                        <button
                            type="button"
                            onClick={() => {
                                setActiveMode('login');
                                setError('');
                            }}
                            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                activeMode === 'login' ? 'bg-primary text-dark' : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            Iniciar Sesión
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setActiveMode('register');
                                setError('');
                            }}
                            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                activeMode === 'register' ? 'bg-primary text-dark' : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            Registrarse Gratis
                        </button>
                    </div>
                )}

                {error && (
                    <div className="mb-4 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs">
                        {error}
                    </div>
                )}

                {successMsg && (
                    <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs">
                        {successMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {activeMode === 'register' && (
                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Nombre y Apellido *
                            </label>
                            <div className="relative">
                                <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Ej. Pastor Carlos Mendoza"
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                            Correo Electrónico *
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="tu@iglesia.org"
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-primary"
                            />
                        </div>
                    </div>

                    {activeMode !== 'recover' && (
                        <div>
                            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                Contraseña *
                            </label>
                            <div className="relative">
                                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Mínimo 6 caracteres"
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                        </div>
                    )}

                    {activeMode === 'register' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                    País
                                </label>
                                <select
                                    value={country}
                                    onChange={(e) => setCountry(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-primary"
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
                                    Estado / Ciudad
                                </label>
                                <div className="relative">
                                    <MapPin className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        value={stateCity}
                                        onChange={(e) => setStateCity(e.target.value)}
                                        placeholder="Ej. Barquisimeto, Lara"
                                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-primary"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                    Iglesia o Red
                                </label>
                                <div className="relative">
                                    <Church className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        value={churchName}
                                        onChange={(e) => setChurchName(e.target.value)}
                                        placeholder="Nombre de tu iglesia"
                                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-primary"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                                    Rol Ministerial
                                </label>
                                <input
                                    type="text"
                                    value={ministryRole}
                                    onChange={(e) => setMinistryRole(e.target.value)}
                                    placeholder="Ej. Pastor, Líder, Intercesor"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary via-yellow-500 to-primary text-dark font-extrabold uppercase text-xs tracking-wider shadow-lg shadow-primary/20 hover:brightness-105 transition-all cursor-pointer disabled:opacity-60"
                    >
                        {submitting
                            ? 'Procesando...'
                            : activeMode === 'login'
                            ? 'Ingresar a la Academia'
                            : activeMode === 'register'
                            ? 'Crear Cuenta y Empezar'
                            : 'Enviar Enlace de Recuperación'}
                    </button>
                </form>

                {/* Google OAuth */}
                {isSupabaseConfigured && activeMode !== 'recover' && (
                    <div className="mt-4">
                        <button
                            type="button"
                            onClick={() => signInWithGoogle().catch((e) => setError(e.message))}
                            className="w-full py-3 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-primary/50 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                            Continuar con Google
                        </button>
                    </div>
                )}

                {/* Links secundarios */}
                <div className="mt-5 text-center text-xs text-zinc-400">
                    {activeMode === 'login' ? (
                        <button
                            type="button"
                            onClick={() => setActiveMode('recover')}
                            className="text-primary hover:underline cursor-pointer"
                        >
                            ¿Olvidaste tu contraseña?
                        </button>
                    ) : activeMode === 'recover' ? (
                        <button
                            type="button"
                            onClick={() => setActiveMode('login')}
                            className="text-primary hover:underline cursor-pointer"
                        >
                            ← Volver a Iniciar Sesión
                        </button>
                    ) : null}
                </div>

                {/* Acceso rápido en Modo Vista Previa (cuando aún no está conectado Supabase) */}
                {!isSupabaseConfigured && (
                    <div className="mt-6 pt-5 border-t border-zinc-800 space-y-2.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center justify-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            Acceso Rápido de Demostración
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={() => handleDemo('student')}
                                className="py-2.5 px-3 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-primary text-xs font-bold text-white cursor-pointer"
                            >
                                Entrar como Estudiante
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDemo('admin')}
                                className="py-2.5 px-3 rounded-xl bg-primary/15 border border-primary/40 hover:bg-primary/25 text-xs font-bold text-primary inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Entrar como Mentor/Admin
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="text-center mt-5">
                <Link to="/" className="text-xs text-zinc-400 hover:text-primary no-underline">
                    ← Volver al Catálogo EFMA
                </Link>
            </div>
        </div>
    );
}
