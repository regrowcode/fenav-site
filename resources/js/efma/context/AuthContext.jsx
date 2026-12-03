import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured, getEfmaConfig } from '../lib/supabase';
import { fetchUserEnrollments, fetchUserProgress } from '../lib/api';

const AuthContext = createContext(null);

const DEMO_USER_STORAGE = 'efma_demo_user';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [enrollments, setEnrollments] = useState([]);
    const [progressMap, setProgressMap] = useState({});
    const [loading, setLoading] = useState(true);

    const loadUserContext = useCallback(async (authUser) => {
        if (!authUser) {
            setProfile(null);
            setEnrollments([]);
            setProgressMap({});
            return;
        }

        if (!isSupabaseConfigured) {
            setProfile(authUser.profile || authUser);
            const [enr, prog] = await Promise.all([
                fetchUserEnrollments(authUser.id),
                fetchUserProgress(authUser.id),
            ]);
            setEnrollments(enr);
            setProgressMap(prog);
            return;
        }

        const [{ data: prof }, enr, prog] = await Promise.all([
            supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
            fetchUserEnrollments(authUser.id),
            fetchUserProgress(authUser.id),
        ]);

        setProfile(
            prof || {
                id: authUser.id,
                email: authUser.email,
                full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Estudiante',
                role: 'student',
                country: 'Venezuela',
                church_name: '',
            }
        );
        setEnrollments(enr);
        setProgressMap(prog);
    }, []);

    useEffect(() => {
        let mounted = true;

        async function init() {
            if (!isSupabaseConfigured) {
                try {
                    const saved = localStorage.getItem(DEMO_USER_STORAGE);
                    if (saved) {
                        const parsed = JSON.parse(saved);
                        if (mounted) {
                            setUser(parsed);
                            await loadUserContext(parsed);
                        }
                    }
                } catch {
                    // ignorar
                } finally {
                    if (mounted) setLoading(false);
                }
                return;
            }

            const { data } = await supabase.auth.getSession();
            const sessionUser = data?.session?.user || null;
            if (mounted) {
                setUser(sessionUser);
                await loadUserContext(sessionUser);
                setLoading(false);
            }
        }

        init();

        if (!isSupabaseConfigured) return;

        const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
            const sessionUser = session?.user || null;
            setUser(sessionUser);
            await loadUserContext(sessionUser);
            setLoading(false);
        });

        return () => {
            mounted = false;
            listener?.subscription?.unsubscribe();
        };
    }, [loadUserContext]);

    const refreshUserData = useCallback(async () => {
        if (user) {
            await loadUserContext(user);
        }
    }, [user, loadUserContext]);

    const signIn = async ({ email, password }) => {
        if (!isSupabaseConfigured) {
            const demoUser = {
                id: `demo-${email.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
                email,
                full_name: email.split('@')[0],
                role: email.toLowerCase().includes('admin') || email.toLowerCase().includes('mentor') ? 'admin' : 'student',
                country: 'Venezuela',
                state_city: 'Barquisimeto, Lara',
                church_name: 'Iglesia Afiliada FENAV',
                ministry_role: 'Líder Ministerial',
                onboarding_completed: true,
            };
            localStorage.setItem(DEMO_USER_STORAGE, JSON.stringify(demoUser));
            setUser(demoUser);
            await loadUserContext(demoUser);
            return { user: demoUser };
        }

        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    };

    const signUp = async ({ email, password, fullName, country, stateCity, churchName, ministryRole }) => {
        if (!isSupabaseConfigured) {
            const demoUser = {
                id: `demo-${email.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
                email,
                full_name: fullName || email.split('@')[0],
                role: 'student',
                country: country || 'Venezuela',
                state_city: stateCity || '',
                church_name: churchName || '',
                ministry_role: ministryRole || 'Líder en formación',
                onboarding_completed: true,
            };
            localStorage.setItem(DEMO_USER_STORAGE, JSON.stringify(demoUser));
            setUser(demoUser);
            await loadUserContext(demoUser);
            return { user: demoUser, needsConfirmation: false };
        }

        const basePath = getEfmaConfig().basePath || '/efma';
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${window.location.origin}${basePath}/mi-aprendizaje`,
                data: {
                    full_name: fullName,
                    country: country || 'Venezuela',
                    state_city: stateCity || '',
                    church_name: churchName || '',
                    ministry_role: ministryRole || '',
                },
            },
        });
        if (error) throw error;

        if (data?.user && data?.session) {
            await supabase
                .from('profiles')
                .update({
                    full_name: fullName,
                    country: country || 'Venezuela',
                    state_city: stateCity || '',
                    church_name: churchName || '',
                    ministry_role: ministryRole || '',
                    onboarding_completed: true,
                })
                .eq('id', data.user.id);
        }

        return {
            user: data.user,
            needsConfirmation: !data.session,
        };
    };

    const signInWithGoogle = async () => {
        if (!isSupabaseConfigured) {
            throw new Error('Configura Supabase en .env.local para habilitar el acceso con Google.');
        }
        const basePath = getEfmaConfig().basePath || '/efma';
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}${basePath}/mi-aprendizaje`,
            },
        });
        if (error) throw error;
    };

    const resetPassword = async (email) => {
        if (!isSupabaseConfigured) {
            return true;
        }
        const basePath = getEfmaConfig().basePath || '/efma';
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}${basePath}/login`,
        });
        if (error) throw error;
        return true;
    };

    const demoQuickLogin = async (role = 'student') => {
        const demoUser = {
            id: role === 'admin' ? 'demo-mentor-admin' : 'demo-student-ve',
            email: role === 'admin' ? 'mentor@fenav.org' : 'lider@iglesia.org',
            full_name: role === 'admin' ? 'Ap. Coordinador EFMA' : 'Carlos Mendoza',
            role,
            country: 'Venezuela',
            state_city: 'Barquisimeto, Lara',
            church_name: 'Iglesia Apostólica Monte Sión',
            ministry_role: role === 'admin' ? 'Coordinador Nacional EFMA' : 'Pastor de Jóvenes',
            onboarding_completed: true,
        };
        localStorage.setItem(DEMO_USER_STORAGE, JSON.stringify(demoUser));
        setUser(demoUser);
        await loadUserContext(demoUser);
    };

    const signOut = async () => {
        if (!isSupabaseConfigured) {
            localStorage.removeItem(DEMO_USER_STORAGE);
            setUser(null);
            setProfile(null);
            setEnrollments([]);
            setProgressMap({});
            return;
        }
        await supabase.auth.signOut();
    };

    const isStaff = profile?.role === 'admin' || profile?.role === 'mentor';

    const hasSchoolAccess = useCallback(
        (school) => {
            if (!school) return false;
            if (school.access_mode === 'open') return true;
            if (isStaff) return true;
            return enrollments.some(
                (e) =>
                    e.school_id === school.id &&
                    ['active', 'conditional', 'basic_level', 'completed'].includes(e.status)
            );
        },
        [enrollments, isStaff]
    );

    return (
        <AuthContext.Provider
            value={{
                user,
                profile,
                enrollments,
                progressMap,
                setProgressMap,
                loading,
                isStaff,
                isSupabaseConfigured,
                hasSchoolAccess,
                refreshUserData,
                signIn,
                signUp,
                signInWithGoogle,
                resetPassword,
                demoQuickLogin,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
    return ctx;
}
