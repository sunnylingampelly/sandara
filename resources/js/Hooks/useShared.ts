import { usePage } from '@inertiajs/react';
import type { SharedProps, Site } from '@/Types';

export function useShared<T extends object = object>() {
    return usePage<SharedProps & T>().props;
}

const fallbackSite: Site = {
    name: 'Sandara',
    legalName: 'Sandara',
    tagline: 'Agricultural trading and food supply',
    phone: null,
    email: null,
    whatsapp: null,
    hours: null,
    address: null,
    social: {},
    logo: '/images/sandara-mark.svg',
    nav: { brands: [], categories: [], hidden: [] },
    year: new Date().getFullYear(),
};

/** Site settings shared with every public page (falls back safely on error pages). */
export function useSite(): Site {
    return usePage<SharedProps>().props.site ?? fallbackSite;
}
