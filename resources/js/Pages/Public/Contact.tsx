import { ChevronRight, Clock, MapPin, MessageSquareText, PhoneCall, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { OfficeCard } from '@/Components/public/Cards';
import { ContactActions } from '@/Components/public/ContactActions';
import { EnquiryForm, EnquirySheet } from '@/Components/public/EnquiryForm';
import { LocalTime } from '@/Components/public/LocalTime';
import { PageHeader } from '@/Components/public/PageHeader';
import { ButtonLink } from '@/Components/ui/Button';
import { Card } from '@/Components/ui/Misc';
import { useSite } from '@/Hooks/useShared';
import type { OfficeData } from '@/Types';
import { cn, displayPhone, telHref } from '@/Utils';

type Tab = 'contact' | 'callback';

export default function Contact({ offices, initialType }: { offices: OfficeData[]; initialType: Tab }) {
    const site = useSite();
    const [tab, setTab] = useState<Tab>(initialType);
    const [sheet, setSheet] = useState<Tab | null>(null);

    // A link that asks for a specific form (e.g. "Request a callback") opens it straight away on phones.
    useEffect(() => {
        if (new URLSearchParams(window.location.search).has('type') && window.matchMedia('(max-width: 1023px)').matches) setSheet(initialType);
    }, [initialType]);
    const tabs: { key: Tab; label: string; icon: typeof PhoneCall; description: string }[] = [
        { key: 'contact', label: 'Send a message', icon: MessageSquareText, description: 'We reply within one to two business days' },
        { key: 'callback', label: 'Request a callback', icon: PhoneCall, description: 'Pick a time and we will call you' },
    ];

    return (
        <>
            <PageHeader title="Contact us" intro="Questions about products, partnerships or orders? Our Hong Kong team is here to help. Send a message or ask us to call you back." back="/" crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
            <div className="container-page grid gap-8 py-8 sm:py-12 lg:grid-cols-[1.3fr_1fr]">
                {/* Phones and tablets: each option opens its form in a sheet */}
                <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card lg:hidden">
                    {tabs.map(({ key, label, icon: Icon, description }) => (
                        <li key={key}>
                            <button type="button" onClick={() => setSheet(key)} className="flex min-h-20 w-full items-center gap-4 px-4 py-3 text-left active:bg-cream">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-forest-900 text-gold-300">
                                    <Icon className="size-5" aria-hidden />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block font-bold text-forest-950">{label}</span>
                                    <span className="block text-sm text-muted">{description}</span>
                                </span>
                                <ChevronRight className="size-5 shrink-0 text-forest-300" aria-hidden />
                            </button>
                        </li>
                    ))}
                </ul>

                <Card className="hidden p-6 lg:block">
                    <div role="tablist" aria-label="Contact method" className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-cream p-1">
                        {tabs.map(({ key, label, icon: Icon }) => (
                            <button
                                key={key}
                                type="button"
                                role="tab"
                                id={`tab-${key}`}
                                aria-selected={tab === key}
                                aria-controls={`panel-${key}`}
                                onClick={() => setTab(key)}
                                className={cn('inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition-colors', tab === key ? 'bg-white text-forest-900 shadow-card' : 'text-muted')}
                            >
                                <Icon className="size-4" aria-hidden />
                                {label}
                            </button>
                        ))}
                    </div>
                    <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
                        <EnquiryForm key={tab} type={tab} idPrefix={tab} />
                    </div>
                </Card>
                <aside className="space-y-4">
                    <Card className="overflow-hidden">
                        <div className="relative">
                            <img src="/images/stock/hong-kong-skyline.jpg" alt="" loading="lazy" className="h-32 w-full object-cover" />
                            <span className="absolute inset-0 bg-forest-950/55" aria-hidden />
                            <p className="absolute bottom-3 left-5 text-white">
                                <span className="block text-xs font-bold uppercase tracking-[0.14em] text-gold-300">Hong Kong office</span>
                                <span className="text-sm">
                                    Local time <LocalTime withDay className="font-semibold" /> ({site.location.utcOffset})
                                </span>
                            </p>
                        </div>
                        <div className="p-5">
                        {site.address ? (
                            <>
                                <p className="flex gap-3 text-sm">
                                    <MapPin className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden />
                                    <span>
                                        <span className="block font-bold text-forest-950">{site.legalName}</span>
                                        <span className="block whitespace-pre-line leading-relaxed text-muted">{site.address}</span>
                                    </span>
                                </p>
                                {site.location.mapUrl && (
                                    <ButtonLink href={site.location.mapUrl} variant="secondary" full className="mt-4" icon={<MapPin className="size-5" aria-hidden />}>
                                        Open in Google Maps
                                    </ButtonLink>
                                )}
                            </>
                        ) : (
                            <p className="text-sm text-muted">Send the form and our sales team will reply within one to two business days.</p>
                        )}
                        <p className="mt-4 text-sm text-muted">We work with buyers in every time zone and reply within one to two business days.</p>
                        {site.phone && (
                            <a href={telHref(site.phone)} className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-white p-3 hover:border-forest-300">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest-700">
                                    <UserRound className="size-5" aria-hidden />
                                </span>
                                <span className="min-w-0">
                                    {site.contactPerson && <span className="block font-bold text-forest-950">{site.contactPerson}</span>}
                                    <span className="block text-sm text-muted">{displayPhone(site.phone)}</span>
                                </span>
                            </a>
                        )}
                        {(site.phone || site.email || site.whatsapp) && <ContactActions stacked className="mt-4" />}
                        {site.hours && (
                            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                                <Clock className="size-4" aria-hidden /> {site.hours} (Hong Kong time)
                            </p>
                        )}
                        </div>
                    </Card>
                </aside>
            </div>
            {tabs.map(({ key }) => (
                <EnquirySheet key={key} type={key} idPrefix={`${key}-sheet`} open={sheet === key} onClose={() => setSheet(null)} />
            ))}
            {offices.length > 0 && (
            <section className="border-t border-line bg-white py-10 sm:py-14" aria-labelledby="offices-title">
                <div className="container-page">
                    <h2 id="offices-title" className="mb-5 text-2xl font-extrabold">
                        Our offices
                    </h2>
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {offices.map((o) => (
                            <li key={o.id}>
                                <OfficeCard office={o} />
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
            )}
        </>
    );
}
