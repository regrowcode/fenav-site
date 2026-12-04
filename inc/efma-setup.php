<?php
/**
 * EFMA (Escuela de Formación Ministerial / Apostólica y Profética)
 * Integración de rutas SPA, carga condicional de Vite/React y puente de configuración con WordPress.
 */

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Determina si la petición actual corresponde a /efma o cualquiera de sus subrutas.
 */
function fenav_is_efma_request(): bool {
    if (is_page('efma') || is_page_template('page-efma.php')) {
        return true;
    }

    if (get_query_var('efma_route') !== '' || get_query_var('efma_fallback')) {
        return true;
    }

    $request_uri = isset($_SERVER['REQUEST_URI']) ? wp_parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) : '';
    $home_path   = wp_parse_url(home_url('/'), PHP_URL_PATH) ?: '/';
    $base        = rtrim($home_path, '/');
    $relative    = ltrim($base !== '' && str_starts_with($request_uri, $base) ? substr($request_uri, strlen($base)) : $request_uri, '/');

    return $relative === 'efma' || str_starts_with($relative, 'efma/');
}

/**
 * Registrar query vars y rewrite rules para /efma/*
 */
add_filter('query_vars', function (array $vars): array {
    $vars[] = 'efma_route';
    $vars[] = 'efma_fallback';
    return $vars;
});

add_action('init', function (): void {
    add_rewrite_rule('^efma/(.+)/?$', 'index.php?pagename=efma&efma_route=$matches[1]', 'top');
    add_rewrite_rule('^efma/?$', 'index.php?pagename=efma', 'top');
});

/**
 * Fallback seguro: garantiza que /efma y /efma/* carguen page-efma.php con HTTP 200
 * incluso antes de crear manualmente la página "efma" en el escritorio de WordPress.
 */
add_action('template_redirect', function (): void {
    if (!fenav_is_efma_request()) {
        return;
    }

    global $wp_query;
    if ($wp_query && $wp_query->is_404) {
        $wp_query->is_404 = false;
        status_header(200);
        set_query_var('efma_fallback', 1);
    }
}, 1);

add_filter('template_include', function (string $template): string {
    if (fenav_is_efma_request()) {
        $efma_template = get_template_directory() . '/page-efma.php';
        if (file_exists($efma_template)) {
            return $efma_template;
        }
    }
    return $template;
}, 99);

/**
 * Título SEO dinámico para la Academia EFMA
 */
add_filter('pre_get_document_title', function (string $title): string {
    if (fenav_is_efma_request()) {
        return 'EFMA — ' . __t(
            'Academia Online de Formación Ministerial | FENAV',
            'Online Ministerial Training Academy | FENAV',
            'Academia Online de Formação Ministerial | FENAV'
        );
    }
    return $title;
}, 20);

/**
 * Meta tags PWA (Manifest, icono y color de tema) únicamente en /efma/*
 */
add_action('wp_head', function (): void {
    if (!fenav_is_efma_request()) {
        return;
    }
    $theme_uri = get_template_directory_uri();
    echo '<link rel="manifest" href="' . esc_url($theme_uri . '/efma-manifest.json') . '">' . "\n";
    echo '<meta name="theme-color" content="#D4AF37">' . "\n";
    echo '<meta name="apple-mobile-web-app-capable" content="yes">' . "\n";
    echo '<meta name="apple-mobile-web-app-title" content="EFMA Campus">' . "\n";
}, 5);

/**
 * Encolar el bundle React de EFMA únicamente en las páginas de la academia
 */
add_action('wp_enqueue_scripts', function (): void {
    if (!fenav_is_efma_request()) {
        return;
    }

    $manifest_path = get_template_directory() . '/dist/.vite/manifest.json';
    $dist_uri      = get_template_directory_uri() . '/dist/';
    $entry_key     = 'resources/js/efma/main.jsx';
    $handle        = 'fenav-efma-app';

    $efma_config = [
        'basePath'       => rtrim(wp_parse_url(home_url('/efma'), PHP_URL_PATH) ?: '/efma', '/'),
        'homeUrl'        => home_url('/'),
        'themeUri'       => get_template_directory_uri(),
        'lang'           => function_exists('fenav_get_current_lang') ? fenav_get_current_lang() : 'es',
        'pagosConfig'    => function_exists('fenav_get_pagos_config') ? fenav_get_pagos_config() : [],
        'supabaseUrl'    => defined('EFMA_SUPABASE_URL') ? EFMA_SUPABASE_URL : '',
        'supabaseKey'    => defined('EFMA_SUPABASE_ANON_KEY') ? EFMA_SUPABASE_ANON_KEY : '',
    ];

    if (file_exists($manifest_path)) {
        $manifest = json_decode(file_get_contents($manifest_path), true);
        if (is_array($manifest) && isset($manifest[$entry_key])) {
            $entry = $manifest[$entry_key];

            // Encolar CSS adicionales si Vite extrajo alguno para EFMA
            if (!empty($entry['css']) && is_array($entry['css'])) {
                foreach ($entry['css'] as $idx => $css_file) {
                    wp_enqueue_style($handle . '-css-' . $idx, $dist_uri . $css_file, [], null);
                }
            }

            wp_enqueue_script($handle, $dist_uri . $entry['file'], [], null, true);
            wp_localize_script($handle, 'EFMA_CONFIG', $efma_config);
        }
    }
}, 30);

/**
 * Asegurar type="module" para el script de EFMA compilado por Vite
 */
add_filter('script_loader_tag', function (string $tag, string $handle, string $src): string {
    if ($handle === 'fenav-efma-app' && !str_contains($tag, 'type="module"')) {
        return str_replace('<script ', '<script type="module" ', $tag);
    }
    return $tag;
}, 10, 3);
