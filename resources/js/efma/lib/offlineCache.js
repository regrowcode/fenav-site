/**
 * Gestor de Caché Offline para EFMA (Optimizado para Venezuela / Baja Conectividad)
 * Guarda el catálogo, guías de lectura y progreso en localStorage para lectura sin internet.
 */

const CACHE_KEYS = {
    catalog: 'efma_offline_catalog_v1',
    savedAt: 'efma_offline_catalog_saved_at',
};

export function saveCatalogOffline(schools, courses) {
    try {
        localStorage.setItem(CACHE_KEYS.catalog, JSON.stringify({ schools, courses }));
        localStorage.setItem(CACHE_KEYS.savedAt, new Date().toISOString());
    } catch {
        // Ignorar cuota excedida
    }
}

export function loadCatalogOffline() {
    try {
        const raw = localStorage.getItem(CACHE_KEYS.catalog);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export function getOfflineSavedAt() {
    try {
        return localStorage.getItem(CACHE_KEYS.savedAt);
    } catch {
        return null;
    }
}
