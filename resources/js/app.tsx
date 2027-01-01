import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { resolvePage } from './resolvePage';

createInertiaApp({
    title: (title) => title,
    resolve: resolvePage,
    setup({ el, App, props }) {
        if (el.hasChildNodes()) {
            hydrateRoot(el, <App {...props} />);
        } else {
            createRoot(el).render(<App {...props} />);
        }
    },
    progress: { color: '#D4A843', delay: 200, showSpinner: false },
});
