import type { ReactNode } from 'react';
import AdminLayout from './Layouts/AdminLayout';
import PublicLayout from './Layouts/PublicLayout';

type PageModule = { default: { layout?: (page: ReactNode) => ReactNode } & ((props: never) => ReactNode) };

const pages = import.meta.glob<PageModule>('./Pages/**/*.tsx');

/**
 * Resolves an Inertia page and applies a persistent layout by area, so the header,
 * bottom navigation and admin sidebar are not re-mounted between visits.
 */
export async function resolvePage(name: string) {
    const loader = pages[`./Pages/${name}.tsx`];
    if (!loader) {
        throw new Error(`Page not found: ${name}`);
    }
    const module = await loader();
    const page = module.default;

    if (page.layout === undefined) {
        if (name.startsWith('Public/')) {
            page.layout = (child: ReactNode) => <PublicLayout>{child}</PublicLayout>;
        } else if (name.startsWith('Admin/') && !name.startsWith('Admin/Auth/')) {
            page.layout = (child: ReactNode) => <AdminLayout>{child}</AdminLayout>;
        }
    }

    return module;
}
