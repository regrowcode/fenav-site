import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
    BookOpen,
    GraduationCap,
    Church,
    ClipboardCheck,
    HeartHandshake,
    FileCheck2,
    Award,
    ShieldCheck,
    LogOut,
    LogIn,
    Sun,
    Moon,
    Menu,
    X,
    Sparkles,
    ChevronLeft,
    ChevronRight,
    Compass,
    WifiOff,
    Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEfmaTheme } from '../context/ThemeContext';
import { t } from '../lib/i18n';

const ROUTE_TITLES = [
    { prefix: '/mi-aprendizaje', title: 'Mi Aprendizaje' },
    { prefix: '/iglesia', title: 'Portal de Iglesias' },
    { prefix: '/practicas', title: 'Prácticas y Portafolio' },
    { prefix: '/aportes', title: 'Sostenibilidad y Aportes' },
    { prefix: '/postulacion', title: 'Postulación Oficial' },
    { prefix: '/certificados', title: 'Certificados EFMA' },
    { prefix: '/examen', title: 'Evaluación del Módulo' },
    { prefix: '/admin', title: 'Panel Mentor y Admin' },
    { prefix: '/aula', title: 'Aula Virtual' },
    { prefix: '/curso', title: 'Detalle del Módulo' },
    { prefix: '/login', title: 'Iniciar Sesión' },
    { prefix: '/registro', title: 'Crear Cuenta' },
];

export default function CampusLayout({ children }) {
    const { user, profile, isStaff, isSupabaseConfigured, signOut } = useAuth();
    const { theme, isLight, toggleTheme } = useEfmaTheme();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [isOffline, setIsOffline] = useState(
        typeof navigator !== 'undefined' ? !navigator.onLine : false
    );
    const [installPrompt, setInstallPrompt] = useState(null);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const goOffline = () => setIsOffline(true);
        const goOnline = () => setIsOffline(false);
        const handleInstall = (e) => {
            e.preventDefault();
            setInstallPrompt(e);
        };

        window.addEventListener('offline', goOffline);
        window.addEventListener('online', goOnline);
        window.addEventListener('beforeinstallprompt', handleInstall);

        // Registrar Service Worker PWA para lectura offline en Venezuela
        if ('serviceWorker' in navigator && window.EFMA_CONFIG?.themeUri) {
            navigator.serviceWorker
                .register(`${window.EFMA_CONFIG.themeUri}/efma-sw.js`)
                .catch(() => { });
        }

        return () => {
            window.removeEventListener('offline', goOffline);
            window.removeEventListener('online', goOnline);
            window.removeEventListener('beforeinstallprompt', handleInstall);
        };
    }, []);

    const handleInstallPwa = async () => {
        if (!installPrompt) return;
        installPrompt.prompt();
        await installPrompt.userChoice;
        setInstallPrompt(null);
    };

    const currentRouteTitle =
        ROUTE_TITLES.find((r) => location.pathname.startsWith(r.prefix))?.title || 'Catálogo de Escuelas';

    const handleSignOut = async () => {
        await signOut();
        setMobileOpen(false);
        navigate('/');
    };

    const navGroups = [
        {
            label: t('Explorar', 'Explore', 'Explorar'),
            items: [
                { to: '/', end: true, icon: Compass, label: t('Catálogo', 'Catalog', 'Catálogo') },
                { to: '/mi-aprendizaje', icon: GraduationCap, label: t('Mi Aprendizaje', 'My Learning', 'Meu Aprendizado') },
                { to: '/postulacion', icon: FileCheck2, label: t('Postulación', 'Apply', 'Inscrição') },
            ],
        },
        {
            label: t('Mi Campus', 'My Campus', 'Meu Campus'),
            items: [
                { to: '/iglesia', icon: Church, label: t('Mi Iglesia', 'My Church', 'Minha Igreja') },
                { to: '/practicas', icon: ClipboardCheck, label: t('Prácticas & Portafolio', 'Projects', 'Práticas') },
                { to: '/aportes', icon: HeartHandshake, label: t('Aportes y Becas', 'Giving', 'Aportes') },
                { to: '/certificados', icon: Award, label: t('Certificados', 'Certificates', 'Certificados') },
            ],
        },
    ];

    if (isStaff) {
        navGroups.push({
            label: t('Coordinación', 'Coordination', 'Coordenação'),
            items: [
                { to: '/admin', icon: ShieldCheck, label: t('Panel Mentor / Admin', 'Mentor Panel', 'Painel Mentor') },
            ],
        });
    }

    const renderNavItem = (item, isCompact = false) => (
        <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileOpen(false)}
            title={isCompact ? item.label : undefined}
            className={({ isActive }) =>
                `group flex items-center ${isCompact ? 'justify-center px-2.5' : 'gap-3 px-3.5'} py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 no-underline ${isActive
                    ? isLight
                        ? 'bg-gradient-to-r from-[#D4AF37] to-[#E5C158] text-[#0A0A0A] font-bold shadow-sm shadow-amber-500/20'
                        : 'bg-gradient-to-r from-primary to-yellow-500 text-dark font-extrabold shadow-md shadow-primary/20'
                    : isLight
                        ? 'text-zinc-600 hover:text-zinc-950 hover:bg-stone-100'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900/90'
                }`
            }
        >
            <item.icon className="w-4 h-4 shrink-0" />
            {!isCompact && <span className="truncate">{item.label}</span>}
        </NavLink>
    );

    return (
        <div
            id="efma-app-shell"
            data-efma-theme={theme}
            className={`min-h-[88vh] transition-colors duration-300 ${isLight ? 'bg-[#F7F5F0] text-zinc-900' : 'bg-[#09090B] text-white'
                }`}
        >
            {/* Banner Modo Offline para Venezuela / Baja Conectividad */}
            {isOffline && (
                <div className="efma-no-print bg-emerald-600/20 border-b border-emerald-500/35 px-4 py-1.5 text-center text-[11px] flex items-center justify-center gap-2">
                    <WifiOff className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className={isLight ? 'text-emerald-950 font-semibold' : 'text-emerald-200'}>
                        <strong>Modo Offline Activo:</strong> Sin conexión a internet. Puedes seguir leyendo el catálogo, citas bíblicas y tus apuntes guardados.
                    </span>
                </div>
            )}

            {/* Banner Vista Previa si aún no está conectado Supabase */}
            {!isSupabaseConfigured && (
                <div className="efma-no-print bg-amber-500/15 border-b border-amber-500/25 px-4 py-1.5 text-center text-[11px] flex flex-wrap items-center justify-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className={isLight ? 'text-amber-950' : 'text-amber-200'}>
                        <strong>Modo Vista Previa EFMA:</strong> Conecta tus llaves en <code className="px-1.5 py-0.5 rounded bg-black/20 font-mono">.env.local</code> para activar Supabase en vivo.
                    </span>
                </div>
            )}

            <div className="flex min-h-[85vh] relative">
                {/* SIDEBAR ESCRITORIO (Estilo Platzi / Linear / MasterClass) */}
                <aside
                    className={`efma-no-print hidden lg:flex flex-col shrink-0 border-r sticky top-[76px] md:top-[84px] h-[calc(100vh-84px)] transition-all duration-300 ${collapsed ? 'w-[76px]' : 'w-64'
                        } ${isLight
                            ? 'bg-white border-stone-200/90'
                            : 'bg-[#0D0D10] border-zinc-800/80'
                        }`}
                >
                    {/* Identidad EFMA en Sidebar */}
                    <div
                        className={`p-4 border-b flex items-center ${collapsed ? 'justify-center' : 'justify-between'
                            } ${isLight ? 'border-stone-200/80' : 'border-zinc-800/80'}`}
                    >
                        <Link to="/" className="flex items-center gap-2.5 no-underline min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D4AF37] via-[#F2D57E] to-[#B68D1C] text-[#0A0A0A] flex items-center justify-center shadow-md shadow-amber-500/20 shrink-0">
                                <GraduationCap className="w-5 h-5" />
                            </div>
                            {!collapsed && (
                                <div className="leading-tight min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <span className={`font-extrabold tracking-tight text-sm ${isLight ? 'text-zinc-950' : 'text-white'}`}>
                                            EFMA
                                        </span>
                                        <span className="text-[9px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-primary/15 text-[#9A7411] dark:text-primary border border-primary/30">
                                            Campus
                                        </span>
                                    </div>
                                    <span className={`text-[10px] block truncate ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                                        Venezuela & LATAM
                                    </span>
                                </div>
                            )}
                        </Link>

                        {!collapsed && (
                            <button
                                type="button"
                                onClick={() => setCollapsed(true)}
                                title="Contraer menú"
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isLight
                                        ? 'text-zinc-400 hover:text-zinc-900 hover:bg-stone-100'
                                        : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
                                    }`}
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {collapsed && (
                        <button
                            type="button"
                            onClick={() => setCollapsed(false)}
                            title="Expandir menú"
                            className={`mx-auto mt-3 p-1.5 rounded-lg transition-colors cursor-pointer ${isLight
                                    ? 'text-zinc-500 hover:bg-stone-100'
                                    : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
                                }`}
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    )}

                    {/* Grupos de Navegación */}
                    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
                        {navGroups.map((group) => (
                            <div key={group.label} className="space-y-1">
                                {!collapsed && (
                                    <p
                                        className={`px-3 text-[10px] font-bold uppercase tracking-[0.2em] mb-2 ${isLight ? 'text-zinc-400' : 'text-zinc-500'
                                            }`}
                                    >
                                        {group.label}
                                    </p>
                                )}
                                {group.items.map((item) => renderNavItem(item, collapsed))}
                            </div>
                        ))}
                    </nav>

                    {/* Pie del Sidebar: Perfil + Cerrar Sesión */}
                    <div
                        className={`p-3 border-t ${isLight ? 'border-stone-200/80 bg-stone-50/70' : 'border-zinc-800/80 bg-zinc-950/60'
                            }`}
                    >
                        {user ? (
                            <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2'}`}>
                                <Link
                                    to="/mi-aprendizaje"
                                    className="flex items-center gap-2.5 min-w-0 no-underline"
                                >
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/30 to-amber-500/20 border border-primary/50 text-primary font-extrabold text-xs flex items-center justify-center uppercase shrink-0">
                                        {(profile?.full_name || user.email || 'E')[0]}
                                    </div>
                                    {!collapsed && (
                                        <div className="min-w-0 leading-tight">
                                            <p className={`text-xs font-bold truncate ${isLight ? 'text-zinc-900' : 'text-white'}`}>
                                                {profile?.full_name || user.email}
                                            </p>
                                            <p className="text-[10px] font-semibold text-[#9A7411] truncate">
                                                {profile?.role === 'admin'
                                                    ? 'Admin EFMA'
                                                    : profile?.role === 'mentor'
                                                        ? 'Mentor'
                                                        : profile?.church_name || profile?.country || 'Estudiante'}
                                            </p>
                                        </div>
                                    )}
                                </Link>

                                {!collapsed && (
                                    <button
                                        type="button"
                                        onClick={handleSignOut}
                                        title="Cerrar sesión"
                                        className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${isLight
                                                ? 'text-zinc-400 hover:text-rose-600 hover:bg-rose-50'
                                                : 'text-zinc-500 hover:text-rose-400 hover:bg-zinc-900'
                                            }`}
                                    >
                                        <LogOut className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        ) : (
                            !collapsed && (
                                <Link
                                    to="/registro"
                                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-primary to-yellow-500 text-dark font-extrabold text-xs no-underline hover:brightness-105 transition-all"
                                >
                                    <span>Crear Cuenta Gratis</span>
                                </Link>
                            )
                        )}
                    </div>
                </aside>

                {/* COLUMNA PRINCIPAL */}
                <div className="flex-1 min-w-0 flex flex-col">
                    {/* BARRA SUPERIOR LIMPIA DE UNA SOLA LÍNEA */}
                    <div
                        className={`efma-no-print sticky top-[76px] md:top-[84px] z-30 border-b backdrop-blur-xl transition-colors duration-300 ${isLight
                                ? 'bg-white/85 border-stone-200/90'
                                : 'bg-[#09090B]/85 border-zinc-800/80'
                            }`}
                    >
                        <div className="px-4 md:px-8 h-14 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                                {/* Botón menú móvil */}
                                <button
                                    type="button"
                                    onClick={() => setMobileOpen(true)}
                                    aria-label="Abrir menú del campus"
                                    className={`lg:hidden p-2 rounded-xl border transition-colors cursor-pointer ${isLight
                                            ? 'bg-stone-50 border-stone-200 text-zinc-700 hover:border-primary'
                                            : 'bg-zinc-900 border-zinc-800 text-zinc-200 hover:border-primary'
                                        }`}
                                >
                                    <Menu className="w-4 h-4" />
                                </button>

                                <div className="flex items-center gap-2 text-xs min-w-0">
                                    <span className="font-extrabold uppercase tracking-widest text-[10px] px-2 py-0.5 rounded-md bg-primary/15 text-[#9A7411] border border-primary/30 hidden sm:inline-block">
                                        EFMA
                                    </span>
                                    <span className={`font-bold text-sm truncate ${isLight ? 'text-zinc-900' : 'text-white'}`}>
                                        {currentRouteTitle}
                                    </span>
                                </div>
                            </div>

                            {/* Controles Derecha: Instalar PWA + Switch Claro/Oscuro + Auth */}
                            <div className="flex items-center gap-2.5 shrink-0">
                                {installPrompt && (
                                    <button
                                        type="button"
                                        onClick={handleInstallPwa}
                                        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/15 border border-primary/40 text-primary text-xs font-bold hover:bg-primary hover:text-dark transition-all cursor-pointer"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>{t('Instalar App', 'Install App', 'Instalar App')}</span>
                                    </button>
                                )}

                                {/* Toggle Light / Dark Mode */}
                                <button
                                    type="button"
                                    onClick={toggleTheme}
                                    aria-label="Cambiar modo claro u oscuro"
                                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition-all cursor-pointer ${isLight
                                            ? 'bg-stone-100 border-stone-200 text-zinc-800 hover:border-amber-400'
                                            : 'bg-zinc-900 border-zinc-800 text-zinc-200 hover:border-primary/60'
                                        }`}
                                >
                                    {isLight ? (
                                        <>
                                            <Moon className="w-3.5 h-3.5 text-amber-600" />
                                            <span className="hidden sm:inline">Modo Oscuro</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sun className="w-3.5 h-3.5 text-primary" />
                                            <span className="hidden sm:inline">Modo Claro</span>
                                        </>
                                    )}
                                </button>

                                {!user ? (
                                    <div className="flex items-center gap-2">
                                        <Link
                                            to="/login"
                                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors no-underline ${isLight
                                                    ? 'border-stone-300 text-zinc-700 hover:border-amber-500 hover:text-zinc-950'
                                                    : 'border-zinc-700 text-zinc-200 hover:border-primary hover:text-primary'
                                                }`}
                                        >
                                            <LogIn className="w-3.5 h-3.5" />
                                            <span>Ingresar</span>
                                        </Link>
                                        <Link
                                            to="/registro"
                                            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-extrabold bg-gradient-to-r from-primary to-yellow-500 text-dark shadow-sm hover:brightness-105 transition-all no-underline"
                                        >
                                            Empezar Gratis
                                        </Link>
                                    </div>
                                ) : (
                                    <Link
                                        to="/mi-aprendizaje"
                                        className={`lg:hidden inline-flex items-center gap-2 px-2.5 py-1 rounded-full border no-underline ${isLight
                                                ? 'bg-stone-50 border-stone-200 text-zinc-900'
                                                : 'bg-zinc-900 border-zinc-800 text-white'
                                            }`}
                                    >
                                        <span className="w-6 h-6 rounded-full bg-primary/20 text-primary font-extrabold text-[11px] flex items-center justify-center uppercase">
                                            {(profile?.full_name || user.email || 'E')[0]}
                                        </span>
                                        <span className="text-xs font-bold max-w-[90px] truncate">
                                            {(profile?.full_name || 'Mi Cuenta').split(' ')[0]}
                                        </span>
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* CONTENIDO PRINCIPAL */}
                    <div className="flex-1 pb-20 lg:pb-0">{children}</div>
                </div>
            </div>

            {/* DRAWER MÓVIL DESLIZABLE */}
            {mobileOpen && (
                <div className="efma-no-print fixed inset-0 z-50 lg:hidden flex">
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div
                        className={`relative w-72 max-w-[85vw] h-full flex flex-col shadow-2xl border-r ${isLight
                                ? 'bg-white border-stone-200 text-zinc-900'
                                : 'bg-[#0D0D10] border-zinc-800 text-white'
                            }`}
                    >
                        <div className={`p-4 border-b flex items-center justify-between ${isLight ? 'border-stone-200' : 'border-zinc-800'}`}>
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-yellow-600 text-dark flex items-center justify-center">
                                    <GraduationCap className="w-4 h-4" />
                                </div>
                                <span className="font-extrabold text-sm">EFMA Campus</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-primary cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <nav className="flex-1 overflow-y-auto p-4 space-y-5">
                            {navGroups.map((group) => (
                                <div key={group.label} className="space-y-1">
                                    <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-1.5">
                                        {group.label}
                                    </p>
                                    {group.items.map((item) => renderNavItem(item, false))}
                                </div>
                            ))}
                        </nav>

                        {user && (
                            <div className={`p-4 border-t ${isLight ? 'border-stone-200' : 'border-zinc-800'}`}>
                                <button
                                    type="button"
                                    onClick={handleSignOut}
                                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-500/15 text-rose-500 font-bold text-xs cursor-pointer"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Cerrar Sesión
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* BARRA INFERIOR MÓVIL TIPO APP (Ideal para teléfonos en Venezuela) */}
            <nav
                className={`efma-no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-xl px-2 py-1.5 grid grid-cols-4 gap-1 ${isLight
                        ? 'bg-white/95 border-stone-200'
                        : 'bg-[#0D0D10]/95 border-zinc-800'
                    }`}
            >
                {[
                    { to: '/', end: true, icon: BookOpen, label: 'Catálogo' },
                    { to: '/mi-aprendizaje', icon: GraduationCap, label: 'Aprender' },
                    { to: '/iglesia', icon: Church, label: 'Iglesia' },
                    { to: isStaff ? '/admin' : '/practicas', icon: isStaff ? ShieldCheck : ClipboardCheck, label: isStaff ? 'Admin' : 'Prácticas' },
                ].map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                            `flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold no-underline transition-colors ${isActive
                                ? 'text-[#B68D1C] bg-primary/10'
                                : isLight
                                    ? 'text-zinc-500'
                                    : 'text-zinc-400'
                            }`
                        }
                    >
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}
