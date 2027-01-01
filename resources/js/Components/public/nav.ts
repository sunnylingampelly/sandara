import { Award, BadgeCheck, FileText, Globe, Newspaper, Users, type LucideIcon } from 'lucide-react';

export interface MoreLink {
    label: string;
    href: string;
    icon: LucideIcon;
    description: string;
}

/** "More" menu: shared by the desktop dropdown, the mobile More tab and the footer. */
export const moreLinks: MoreLink[] = [
    { label: 'Our team', href: '/team', icon: Users, description: 'Leadership and operations' },
    { label: 'Certificates', href: '/certificates', icon: BadgeCheck, description: 'Certification and registrations' },
    { label: 'Achievements', href: '/achievements', icon: Award, description: 'Awards and recognition' },
    { label: 'Global presence', href: '/global-presence', icon: Globe, description: 'Our offices' },
    { label: 'Press releases', href: '/press-releases', icon: Newspaper, description: 'News and announcements' },
    { label: 'Brand guidelines', href: '/brand-guidelines', icon: FileText, description: 'Logo and colour usage' },
];

export const primaryLinks = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: 'Brands', href: '/brands' },
    { label: 'About', href: '/about' },
    { label: 'Gallery', href: '/gallery' },
    { label: 'Contact', href: '/contact' },
];

/** Drops links to sections that have no published content yet (see HandleInertiaRequests). */
export function visibleLinks<T extends { href: string }>(links: T[], hidden: string[] | undefined): T[] {
    return hidden?.length ? links.filter((l) => !hidden.includes(l.href)) : links;
}

export function isActive(current: string, href: string): boolean {
    const path = current.split('?')[0];
    return href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
}
