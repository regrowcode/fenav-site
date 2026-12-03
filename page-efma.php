<?php
/**
 * Template Name: EFMA - Academia Online
 * Plantilla de integración para la Academia Online EFMA (React + Vite + Supabase)
 */
get_header();
?>

<section id="efma-wrapper" class="bg-dark text-white min-h-[85vh] relative">
    <div id="efma-root" class="min-h-[85vh]">
        <!-- Estado de carga inicial mientras se hidrata el bundle React -->
        <div class="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center">
            <div class="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/40 flex items-center justify-center mb-5 animate-pulse">
                <svg class="w-7 h-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
            </div>
            <p class="text-xs font-bold uppercase tracking-[0.3em] text-primary mb-2">EFMA • FENAV</p>
            <p class="text-sm text-zinc-400">
                <?php echo __t('Cargando Academia Online de Formación Ministerial...', 'Loading Online Ministerial Training Academy...', 'Carregando Academia Online de Formação Ministerial...'); ?>
            </p>
        </div>
    </div>
</section>

<?php
get_footer();
