import { Link } from '@inertiajs/react';
import { ChevronRight, Cookie, FileText, Images, Info, PackageCheck, ShieldCheck } from 'lucide-react';
import { ContactActions } from '@/Components/public/ContactActions';
import { moreLinks, visibleLinks } from '@/Components/public/nav';
import { SocialIcon, socialLabels } from '@/Components/public/SocialIcon';
import { useSite } from '@/Hooks/useShared';
import type { LucideIcon } from 'lucide-react';

function Group({ title, items }: { title: string; items: { label: string; href: string; icon: LucideIcon; description?: string }[] }) {
    return (
        <section aria-label={title}>
            <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wider text-muted">{title}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card">
                {items.map(({ label, href, icon: Icon, description }) => (
                    <li key={href}>
                        <Link href={href} className="flex min-h-14 items-center gap-3 px-4 py-2.5 active:bg-cream">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                                <Icon className="size-5" aria-hidden />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block font-semibold text-forest-950">{label}</span>
                                {description && <span className="block truncate text-sm text-muted">{description}</span>}
                            </span>
                            <ChevronRight className="size-5 text-forest-300" aria-hidden />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

/** Mobile "More" tab: every secondary page in an app-style list. */
export default function More() {
    const site = useSite();
    const legal = visibleLinks(
        [
            { label: 'Privacy policy', href: '/privacy-policy', icon: ShieldCheck },
            { label: 'Terms and conditions', href: '/terms-and-conditions', icon: FileText },
            { label: 'Cookie policy', href: '/cookie-policy', icon: Cookie },
        ],
        site.nav.hidden,
    );
    return (
        <div className="container-page max-w-2xl space-y-6 py-6">
            <h1 className="text-[1.75rem] font-extrabold">More</h1>
            <Group
                title="Company"
                items={visibleLinks(
                    [
                        { label: 'About SANDARA Aung Co., Limited', href: '/about', icon: Info, description: 'Who we are and how we work' },
                        { label: 'Gallery', href: '/gallery', icon: Images, description: 'Products, facilities and events' },
                        ...moreLinks,
                    ],
                    site.nav.hidden,
                )}
            />
            <Group title="Buying from us" items={[{ label: 'Request a quote', href: '/quote', icon: PackageCheck, description: 'Pricing, packaging and availability' }]} />
            {(site.phone || site.email || site.whatsapp) && (
                <section aria-label="Contact">
                    <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wider text-muted">Talk to us</h2>
                    <ContactActions stacked />
                </section>
            )}
            {Object.keys(site.social).length > 0 && (
                <ul className="flex justify-center gap-2" aria-label="Social media">
                    {Object.entries(site.social).map(([key, href]) => (
                        <li key={key}>
                            <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex size-12 items-center justify-center rounded-full border border-line bg-white text-forest-800" aria-label={socialLabels[key]}>
                                <SocialIcon name={key} className="size-5" />
                            </a>
                        </li>
                    ))}
                </ul>
            )}
            {legal.length > 0 && <Group title="Legal" items={legal} />}
        </div>
    );
}
