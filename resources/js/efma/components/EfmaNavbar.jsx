import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    BookOpen,
    GraduationCap,
    FileCheck2,
    ShieldCheck,
    Award,
    LogOut,
    LogIn,
    Sparkles,
    Church,
    ClipboardCheck,
    HeartHandshake,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { t } from '../lib/i18n';

export default function EfmaNavbar() {
    const { user, profile, isStaff, isSupabaseConfigured, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/');
    };

    const navLinkClass = ({ isActive }) =>
        `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all no-underline ${
            isActive
                ? 'bg-primary text-dark shadow-sm'
                : 'text-zinc-300 hover:text-primary hover:bg-zinc-900'
        }`;

    return (
        <div className="efma-no-print bg-zinc-950/95 border-b border-primary/25 sticky top-[76px] md:top-[84px] z-40 backdrop-blur-md">
            {!isSupabaseConfigured && (
                <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-1.5 text-center text-[11px] text-amber-200 flex flex-wrap items-center justify-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>
                        <strong>Modo Vista Previa EFMA:</strong> Navega todo el pensum oficial y prueba el aula o la postulación. Conecta tu proyecto en{' '}
                        <code className="px-1.5 py-0.5 rounded bg-black/50 text-primary">.env.local</code> para activar Supabase en vivo.
                    </span>
                </div>
            )}

            <div className="container mx-auto max-w-7xl px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
                {/* Identidad EFMA */}
                <Link to="/" className="flex items-center gap-2.5 group no-underline">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-yellow-600 text-dark flex items-center justify-center shadow-lg shadow-primary/20">
                        <GraduationCap className="w-5 h-5" />
                    </div>
                    <div className="leading-tight">
                        <div className="flex items-center gap-2">
                            <span className="font-extrabold text-white tracking-tight text-sm md:text-base">
                                EFMA
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30">
                                {t('Academia', 'Academy', 'Academia')}
                            </span>
                        </div>
                        <span className="text-[11px] text-zinc-400 hidden sm:block">
                            {t('Formación Ministerial • Venezuela & LATAM', 'Ministerial Training • Venezuela & LATAM', 'Formação Ministerial • Venezuela & LATAM')}
                        </span>
                    </div>
                </Link>

                {/* Links principales */}
                <nav className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                    <NavLink to="/" end className={navLinkClass}>
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{t('Catálogo', 'Catalog', 'Catálogo')}</span>
                    </NavLink>

                    <NavLink to="/mi-aprendizaje" className={navLinkClass}>
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>{t('Mi Aprendizaje', 'My Learning', 'Meu Aprendizado')}</span>
                    </NavLink>

                    <NavLink to="/iglesia" className={navLinkClass}>
                        <Church className="w-3.5 h-3.5" />
                        <span>{t('Mi Iglesia', 'My Church', 'Minha Igreja')}</span>
                    </NavLink>

                    <NavLink to="/practicas" className={navLinkClass}>
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        <span>{t('Prácticas', 'Projects', 'Práticas')}</span>
                    </NavLink>

                    <NavLink to="/aportes" className={navLinkClass}>
                        <HeartHandshake className="w-3.5 h-3.5" />
                        <span>{t('Aportes', 'Giving', 'Aportes')}</span>
                    </NavLink>

                    <NavLink to="/postulacion" className={navLinkClass}>
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>{t('Postulación', 'Apply', 'Inscrição')}</span>
                    </NavLink>

                    <NavLink to="/certificados" className={navLinkClass}>
                        <Award className="w-3.5 h-3.5" />
                        <span className="hidden xl:inline">{t('Certificados', 'Certificates', 'Certificados')}</span>
                    </NavLink>

                    {isStaff && (
                        <NavLink to="/admin" className={navLinkClass}>
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>{t('Panel Mentor', 'Mentor Panel', 'Painel Mentor')}</span>
                        </NavLink>
                    )}
                </nav>

                {/* Cuenta de usuario */}
                <div className="flex items-center gap-2">
                    {user ? (
                        <div className="flex items-center gap-2.5">
                            <Link
                                to="/mi-aprendizaje"
                                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 hover:border-primary/40 transition-colors no-underline"
                            >
                                <div className="w-6 h-6 rounded-full bg-primary/20 text-primary font-extrabold text-xs flex items-center justify-center uppercase">
                                    {(profile?.full_name || user.email || 'E')[0]}
                                </div>
                                <div className="text-left leading-none">
                                    <p className="text-xs font-bold text-white max-w-[120px] truncate">
                                        {profile?.full_name || user.email}
                                    </p>
                                    <p className="text-[10px] text-primary capitalize">
                                        {profile?.role === 'admin'
                                            ? 'Admin EFMA'
                                            : profile?.role === 'mentor'
                                            ? 'Mentor'
                                            : profile?.country || 'Estudiante'}
                                    </p>
                                </div>
                            </Link>

                            <button
                                type="button"
                                onClick={handleSignOut}
                                title="Cerrar sesión"
                                className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-zinc-200 border border-zinc-700 hover:border-primary/60 hover:text-primary transition-colors no-underline"
                            >
                                <LogIn className="w-3.5 h-3.5" />
                                <span>{t('Ingresar', 'Sign In', 'Entrar')}</span>
                            </Link>
                            <Link
                                to="/registro"
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-extrabold bg-gradient-to-r from-primary to-yellow-500 text-dark shadow-md shadow-primary/20 hover:scale-105 transition-all no-underline"
                            >
                                <span>{t('Crear Cuenta', 'Sign Up', 'Criar Conta')}</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
