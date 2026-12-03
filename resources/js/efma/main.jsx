import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { getEfmaConfig } from './lib/supabase';

const mountEl = document.getElementById('efma-root');

if (mountEl) {
    const { basePath } = getEfmaConfig();
    createRoot(mountEl).render(
        <React.StrictMode>
            <BrowserRouter basename={basePath}>
                <App />
            </BrowserRouter>
        </React.StrictMode>
    );
}
