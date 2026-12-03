import { createClient } from '@supabase/supabase-js';

const runtimeConfig = typeof window !== 'undefined' ? window.EFMA_CONFIG || {} : {};

const rawSupabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ||
    runtimeConfig.supabaseUrl ||
    '';

function normalizeSupabaseUrl(url) {
    if (!url) return '';
    try {
        return new URL(url.trim()).origin;
    } catch {
        return url.trim().replace(/\/+$/, '');
    }
}

const supabaseUrl = normalizeSupabaseUrl(rawSupabaseUrl);

const supabaseAnonKey =
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    runtimeConfig.supabaseKey ||
    '';

export const isSupabaseConfigured = Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('tu-proyecto') &&
    !supabaseAnonKey.includes('tu-supabase')
);

export const supabase = isSupabaseConfigured
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
        },
    })
    : null;

export function getEfmaConfig() {
    return {
        basePath: runtimeConfig.basePath || '/efma',
        homeUrl: runtimeConfig.homeUrl || '/',
        themeUri: runtimeConfig.themeUri || '',
        lang: runtimeConfig.lang || 'es',
        pagosConfig: runtimeConfig.pagosConfig || {},
    };
}
