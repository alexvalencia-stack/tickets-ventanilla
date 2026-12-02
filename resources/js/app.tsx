import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import type { ComponentType } from 'react';

createInertiaApp({
    title: (titulo) => (titulo ? `${titulo} · Catastros y Avalúos` : 'Catastros y Avalúos'),
    resolve: (nombre) => {
        const paginas = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx', { eager: true });
        return paginas[`./pages/${nombre}.tsx`];
    },
    setup({ el, App, props }) {
        createRoot(el!).render(<App {...props} />);
    },
    progress: { color: '#0369a1' },
});
