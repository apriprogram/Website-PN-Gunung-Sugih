import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const siteName = 'PN Gunung Sugih';

createInertiaApp({
    title: (title) => (title ? `${title} | ${siteName}` : 'Pengadilan Negeri Gunung Sugih Kelas IB'),
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#c52b12',
        showSpinner: false,
    },
});
