import { getEfmaConfig } from './supabase';

/**
 * Helper simple de traducción sincronizado con el idioma activo de FENAV (ES / EN / PT)
 */
export function t(es, en = '', pt = '') {
    const lang = getEfmaConfig().lang || 'es';
    if (lang === 'en' && en) return en;
    if (lang === 'pt' && pt) return pt;
    return es;
}

export const LATAM_COUNTRIES = [
    'Venezuela',
    'Colombia',
    'Ecuador',
    'Perú',
    'Chile',
    'Argentina',
    'México',
    'Brasil',
    'Panamá',
    'Costa Rica',
    'República Dominicana',
    'Guatemala',
    'Honduras',
    'El Salvador',
    'Nicaragua',
    'Bolivia',
    'Paraguay',
    'Uruguay',
    'Estados Unidos (Diáspora)',
    'España (Diáspora)',
    'Otro',
];

export const CHARACTER_AREAS = [
    {
        key: 'humildad',
        label: 'Humildad',
        desc: 'Reconoce errores y aprende de otros con mansedumbre.',
    },
    {
        key: 'integridad',
        label: 'Integridad',
        desc: 'Honesto en finanzas, palabras y compromisos asumidos.',
    },
    {
        key: 'estabilidad_emocional',
        label: 'Estabilidad emocional',
        desc: 'No reacciona exageradamente ante presión o crítica.',
    },
    {
        key: 'relaciones_saludables',
        label: 'Relaciones saludables',
        desc: 'Mantiene relaciones sanas sin conflictos crónicos.',
    },
    {
        key: 'sometimiento',
        label: 'Sometimiento',
        desc: 'Responde bien a autoridad espiritual legítima y corrección.',
    },
    {
        key: 'disciplina',
        label: 'Disciplina',
        desc: 'Cumple compromisos, puntual, ordenado en su vida ministerial.',
    },
    {
        key: 'generosidad',
        label: 'Generosidad',
        desc: 'Da tiempo, recursos y reconocimiento a otros sin recelo.',
    },
    {
        key: 'paciencia',
        label: 'Paciencia',
        desc: 'Tolera procesos largos de formación y no se apresura.',
    },
];

export const APPLICATION_STATUS_META = {
    pending: {
        label: 'En revisión inicial',
        color: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
    references_check: {
        label: 'Verificando referencias',
        color: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    },
    interview: {
        label: 'Entrevista agendada',
        color: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    },
    approved: {
        label: 'Aceptado',
        color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    },
    conditional: {
        label: 'Aceptado condicional',
        color: 'bg-yellow-500/15 text-yellow-200 border-yellow-500/30',
    },
    basic_level: {
        label: 'Aceptado nivel básico',
        color: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
    },
    rejected: {
        label: 'No aceptado por ahora',
        color: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    },
};
