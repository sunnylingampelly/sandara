import { usePage } from '@inertiajs/react';
import type { SharedProps, Site } from '@/Types';

export function useShared<T extends object = object>() {
    return usePage<SharedProps & T>().props;
}

const fallbackSite: Site = {
    name: 'SANDARA Aung Co., Limited',
    legalName: 'SANDARA Aung Co., Limited',
    tagline: 'Agricultural trading from Hong Kong',
    phone: null,
    contactPerson: null,
    email: null,
    whatsapp: null,
    hours: null,
    address: null,
    location: { timezone: 'Asia/Hong_Kong', timezoneLabel: 'HKT', utcOffset: 'UTC+8', locality: 'Sheung Wan', region: 'Hong Kong', mapUrl: null },
    social: {},
    logo: '/images/sandara-logo-square.png',
    nav: { brands: [], categories: [], hidden: [] },
    year: new Date().getFullYear(),
};

/** Site settings shared with every public page (falls back safely on error pages). */
export function useSite(): Site {
    return usePage<SharedProps>().props.site ?? fallbackSite;
}
