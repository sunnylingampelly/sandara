import { ChevronRight, Clock, MessageSquareText, PhoneCall } from 'lucide-react';
import { useEffect, useState } from 'react';
import { OfficeCard } from '@/Components/public/Cards';
import { ContactActions } from '@/Components/public/ContactActions';
import { EnquiryForm, EnquirySheet } from '@/Components/public/EnquiryForm';
import { PageHeader } from '@/Components/public/PageHeader';
import { Card } from '@/Components/ui/Misc';
import { useSite } from '@/Hooks/useShared';
import type { OfficeData } from '@/Types';
import { cn } from '@/Utils';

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
            <PageHeader title="Contact us" intro="Questions about products, partnerships or orders? Send a message or ask us to call you back." back="/" crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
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
                    <Card className="p-5">
                        <h2 className="text-base font-bold">Quick contact</h2>
                        {site.address ? (
                            <p className="mt-1 whitespace-pre-line text-sm text-muted">{site.address}</p>
                        ) : (
                            <p className="mt-1 text-sm text-muted">Send the form and our sales team will reply within one to two business days.</p>
                        )}
                        {(site.phone || site.email || site.whatsapp) && <ContactActions stacked className="mt-4" />}
                        {site.hours && (
                            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                                <Clock className="size-4" aria-hidden /> {site.hours}
                            </p>
                        )}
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
