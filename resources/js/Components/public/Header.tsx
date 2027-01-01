import { Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, Phone, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ButtonLink } from '@/Components/ui/Button';
import { useSite } from '@/Hooks/useShared';
import { cn, telHref } from '@/Utils';
import { Logo } from './Logo';
import { isActive, moreLinks as allMoreLinks, primaryLinks as allPrimaryLinks, visibleLinks } from './nav';
import { SearchSheet } from './SearchSheet';

export function Header() {
    const { url } = usePage();
    const site = useSite();
    const primaryLinks = visibleLinks(allPrimaryLinks, site.nav.hidden);
    const moreLinks = visibleLinks(allMoreLinks, site.nav.hidden);
    const [searchOpen, setSearchOpen] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);
    const moreRef = useRef<HTMLDivElement>(null);
    const moreActive = moreLinks.some((l) => isActive(url, l.href));

    useEffect(() => router.on('navigate', () => setMoreOpen(false)), []);
    useEffect(() => {
        if (!moreOpen) return;
        const onClick = (e: MouseEvent) => !moreRef.current?.contains(e.target as Node) && setMoreOpen(false);
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMoreOpen(false);
        document.addEventListener('mousedown', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, [moreOpen]);

    const linkClass = (active: boolean) =>
        cn('relative inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-[0.95rem] font-semibold transition-colors', active ? 'text-white' : 'text-forest-100/80 hover:text-white');

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-forest-950 pt-safe text-white">
            <div className="container-page flex h-16 items-center justify-between gap-3 lg:h-[4.5rem]">
                <Logo light />

                <nav aria-label="Main" className="hidden items-center lg:flex">
                    {primaryLinks.map((link) => {
                        const active = isActive(url, link.href);
                        return (
                            <Link key={link.href} href={link.href} className={linkClass(active)} aria-current={active ? 'page' : undefined}>
                                {link.label}
                                {active && <span className="absolute inset-x-3 -bottom-[13px] h-[3px] rounded-full bg-gold-400" aria-hidden />}
                            </Link>
                        );
                    })}
                    <div className="relative" ref={moreRef}>
                        <button type="button" className={linkClass(moreActive)} aria-expanded={moreOpen} aria-controls="more-menu" onClick={() => setMoreOpen((v) => !v)}>
                            More <ChevronDown className={cn('size-4 transition-transform', moreOpen && 'rotate-180')} aria-hidden />
                        </button>
                        {moreOpen && (
                            <div id="more-menu" className="absolute right-0 top-full mt-3 w-80 animate-fade-in rounded-2xl border border-line bg-white p-2 shadow-raised">
                                <ul>
                                    {moreLinks.map(({ label, href, icon: Icon, description }) => (
                                        <li key={href}>
                                            <Link href={href} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-cream" aria-current={isActive(url, href) ? 'page' : undefined}>
                                                <span className="flex size-10 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                                                    <Icon className="size-5" aria-hidden />
                                                </span>
                                                <span>
                                                    <span className="block text-sm font-semibold text-forest-950">{label}</span>
                                                    <span className="block text-xs text-muted">{description}</span>
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </nav>

                <div className="flex items-center gap-1 sm:gap-2">
                    <button type="button" onClick={() => setSearchOpen(true)} className="inline-flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10" aria-label="Search products">
                        <Search className="size-5" aria-hidden />
                    </button>
                    {site.phone && (
                        <a href={telHref(site.phone)} className="inline-flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10 lg:hidden" aria-label={`Call ${site.phone}`}>
                            <Phone className="size-5" aria-hidden />
                        </a>
                    )}
                    <span className="hidden sm:block">
                        <ButtonLink href="/quote" variant="gold" size="sm">
                            Request a quote
                        </ButtonLink>
                    </span>
                </div>
            </div>
            <SearchSheet open={searchOpen} onClose={() => setSearchOpen(false)} />
        </header>
    );
}
