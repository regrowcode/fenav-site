import { Compass, Crown, Flame, Shield } from 'lucide-react';

/**
 * Identidad visual diferenciada por escuela para dar riqueza visual estilo Platzi/MasterClass
 */
export const SCHOOL_THEMES = {
    'fundamentos-ministeriales': {
        icon: Compass,
        shortLabel: 'Fundamentos',
        coverGradient: 'from-emerald-950 via-teal-950/90 to-zinc-950',
        accentGlow: 'bg-emerald-400/20',
        accentRing: 'ring-emerald-400/30',
        iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        pillLight: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        pillDark: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        barGradient: 'from-emerald-400 to-teal-300',
    },
    'escuela-apostolica': {
        icon: Crown,
        shortLabel: 'Apostólica',
        coverGradient: 'from-amber-950 via-yellow-950/80 to-zinc-950',
        accentGlow: 'bg-primary/25',
        accentRing: 'ring-primary/40',
        iconBg: 'bg-primary/20 text-primary border-primary/40',
        pillLight: 'bg-amber-50 text-amber-800 border-amber-200',
        pillDark: 'bg-primary/15 text-primary border-primary/35',
        barGradient: 'from-primary to-yellow-300',
    },
    'escuela-profetica': {
        icon: Flame,
        shortLabel: 'Profética',
        coverGradient: 'from-violet-950 via-purple-950/85 to-zinc-950',
        accentGlow: 'bg-violet-400/20',
        accentRing: 'ring-violet-400/35',
        iconBg: 'bg-violet-500/20 text-violet-300 border-violet-400/35',
        pillLight: 'bg-violet-50 text-violet-700 border-violet-200',
        pillDark: 'bg-violet-500/15 text-violet-300 border-violet-500/35',
        barGradient: 'from-violet-400 to-fuchsia-300',
    },
    'alineacion-y-conflictos': {
        icon: Shield,
        shortLabel: 'Alineación',
        coverGradient: 'from-sky-950 via-blue-950/85 to-zinc-950',
        accentGlow: 'bg-sky-400/20',
        accentRing: 'ring-sky-400/35',
        iconBg: 'bg-sky-500/20 text-sky-300 border-sky-400/35',
        pillLight: 'bg-sky-50 text-sky-700 border-sky-200',
        pillDark: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
        barGradient: 'from-sky-400 to-cyan-300',
    },
};

export function getSchoolTheme(slug) {
    return SCHOOL_THEMES[slug] || SCHOOL_THEMES['escuela-apostolica'];
}

export function pluralize(count, singular, plural) {
    return `${count} ${count === 1 ? singular : plural}`;
}
