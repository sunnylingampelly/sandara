import { Link } from '@inertiajs/react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useSite } from '@/Hooks/useShared';
import { displayPhone, telHref } from '@/Utils';
import { LocalTime } from './LocalTime';
import { Logo } from './Logo';
import { moreLinks, visibleLinks } from './nav';
import { SocialIcon, socialLabels } from './SocialIcon';

export function Footer() {
    const site = useSite();

    return (
        <footer className="bg-forest-950 text-white/80">
            <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:py-16">
                <div className="space-y-4">
                    <Logo light />
                    <p className="max-w-sm text-sm leading-relaxed">
                        {site.name} is a Hong Kong trading company supplying agricultural products, spices, seafood and packaged foods to wholesale and food-business buyers worldwide.
                    </p>
                    {Object.keys(site.social).length > 0 && (
                        <ul className="flex flex-wrap gap-2" aria-label="Social media">
                            {Object.entries(site.social).map(([key, href]) => (
                                <li key={key}>
                                    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label={socialLabels[key]}>
                                        <SocialIcon name={key} className="size-5" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div>
                    <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gold-300">Products</h2>
                    <ul className="space-y-1">
                        {site.nav.categories.map((c) => (
                            <li key={c.slug}>
                                <Link href={`/products/category/${c.slug}`} className="inline-flex min-h-10 items-center text-sm hover:text-white">
                                    {c.name}
                                </Link>
                            </li>
                        ))}
                        {!site.nav.hidden.includes('/brands') && (
                            <li>
                                <Link href="/brands" className="inline-flex min-h-10 items-center text-sm hover:text-white">
                                    Our brands
                                </Link>
                            </li>
                        )}
                    </ul>
                </div>

                <div>
                    <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gold-300">Company</h2>
                    <ul className="space-y-1">
                        {visibleLinks([{ label: 'About us', href: '/about' }, { label: 'Gallery', href: '/gallery' }, ...moreLinks], site.nav.hidden).map((l) => (
                            <li key={l.href}>
                                <Link href={l.href} className="inline-flex min-h-10 items-center text-sm hover:text-white">
                                    {l.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gold-300">Hong Kong office</h2>
                    <ul className="space-y-3 text-sm">
                        {site.address && (
                            <li className="flex gap-3">
                                <MapPin className="mt-0.5 size-5 shrink-0 text-gold-300" aria-hidden />
                                <span>
                                    <span className="block whitespace-pre-line leading-relaxed">{site.address}</span>
                                    {site.location.mapUrl && (
                                        <a href={site.location.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-10 items-center font-semibold text-gold-300 hover:text-white">
                                            View on map
                                        </a>
                                    )}
                                </span>
                            </li>
                        )}
                        <li className="flex items-center gap-3">
                            <Clock className="size-5 shrink-0 text-gold-300" aria-hidden />
                            <span>
                                Local time <LocalTime className="font-semibold text-white" /> <span className="text-white/60">({site.location.utcOffset})</span>
                            </span>
                        </li>
                        {site.phone && (
                            <li>
                                <a href={telHref(site.phone)} className="flex min-h-10 items-center gap-3 hover:text-white">
                                    <Phone className="size-5 shrink-0 text-gold-300" aria-hidden />
                                    <span>
                                        {site.contactPerson && <span className="block font-semibold text-white">{site.contactPerson}</span>}
                                        {displayPhone(site.phone)}
                                    </span>
                                </a>
                            </li>
                        )}
                        {site.email && (
                            <li>
                                <a href={`mailto:${site.email}`} className="flex min-h-10 items-center gap-3 break-all hover:text-white">
                                    <Mail className="size-5 shrink-0 text-gold-300" aria-hidden />
                                    {site.email}
                                </a>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
            <div className="border-t border-white/10">
                <div className="container-page flex flex-col gap-3 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        © {site.year} {site.legalName}. Registered in Hong Kong. All rights reserved.
                    </p>
                    <ul className="flex flex-wrap gap-x-4 gap-y-1">
                        {visibleLinks(
                            [
                                { label: 'Privacy policy', href: '/privacy-policy' },
                                { label: 'Terms and conditions', href: '/terms-and-conditions' },
                                { label: 'Cookie policy', href: '/cookie-policy' },
                                { label: 'Sitemap', href: '/sitemap.xml' },
                                { label: 'Photo credits', href: '/credits' },
                            ],
                            site.nav.hidden,
                        ).map(({ label, href }) => (
                            <li key={href}>
                                {href.endsWith('.xml') ? (
                                    <a href={href} className="inline-flex min-h-11 items-center hover:text-white">
                                        {label}
                                    </a>
                                ) : (
                                    <Link href={href} className="inline-flex min-h-11 items-center hover:text-white">
                                        {label}
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </footer>
    );
}
