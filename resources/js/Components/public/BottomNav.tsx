import { Link, usePage } from '@inertiajs/react';
import { Ellipsis, House, Package, PackageCheck, Phone, Tags } from 'lucide-react';
import { useSite } from '@/Hooks/useShared';
import { cn } from '@/Utils';
import { isActive, moreLinks } from './nav';

const allTabs = [
    { label: 'Home', href: '/', icon: House },
    { label: 'Products', href: '/products', icon: Package },
    { label: 'Brands', href: '/brands', icon: Tags },
    { label: 'Contact', href: '/contact', icon: Phone },
    { label: 'More', href: '/more', icon: Ellipsis },
];

const moreSection = ['/more', '/about', '/gallery', '/quote', '/search', '/privacy-policy', '/terms-and-conditions', '/cookie-policy', ...moreLinks.map((l) => l.href)];

/** App-style tab bar for phones and small tablets. */
export function BottomNav() {
    const { url } = usePage();
    const site = useSite();
    // Until a brand is published, the Brands tab becomes a shortcut to the quote form.
    const tabs = site.nav.hidden.includes('/brands') ? allTabs.map((t) => (t.href === '/brands' ? { label: 'Quote', href: '/quote', icon: PackageCheck } : t)) : allTabs;
    // "More" lights up for secondary pages, but never alongside a tab that matches the page itself.
    const ownTab = tabs.some((t) => t.href !== '/more' && isActive(url, t.href));
    const active = (href: string) => (href === '/more' ? !ownTab && moreSection.some((h) => isActive(url, h)) : isActive(url, href));

    return (
        <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-safe backdrop-blur transition-transform duration-200 typing:pointer-events-none typing:translate-y-full lg:hidden">
            <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
                {tabs.map(({ label, href, icon: Icon }) => {
                    const on = active(href);
                    return (
                        <li key={href}>
                            <Link
                                href={href}
                                aria-current={on ? 'page' : undefined}
                                className={cn('flex h-full flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold transition-colors', on ? 'text-forest-900' : 'text-muted')}
                            >
                                <span className={cn('flex h-7 w-14 items-center justify-center rounded-full transition-colors', on && 'bg-forest-100')}>
                                    <Icon className="size-[1.35rem]" strokeWidth={on ? 2.4 : 2} aria-hidden />
                                </span>
                                {label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
