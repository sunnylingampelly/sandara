import { ArrowRight } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { OfficeCard } from '@/Components/public/Cards';
import { PageHeader } from '@/Components/public/PageHeader';
import { ButtonLink } from '@/Components/ui/Button';
import { Card, Prose } from '@/Components/ui/Misc';
import type { OfficeData, PageContent } from '@/Types';
import { moreLinks, visibleLinks } from '@/Components/public/nav';
import { useSite } from '@/Hooks/useShared';

interface Props {
    page: PageContent;
    facts: { label: string; value: string | null }[];
    offices: OfficeData[];
}

export default function About({ page, facts, offices }: Props) {
    const site = useSite();
    const links = visibleLinks(moreLinks, site.nav.hidden).slice(0, 4);
    const shownFacts = facts.filter((f) => f.value);
    return (
        <>
            <PageHeader title={page.title} intro={page.summary} image="/images/stock/quality-check.jpg" eyebrow="About us" back="/more" crumbs={[{ label: 'Home', href: '/' }, { label: 'About' }]} />
            <div className="container-page grid gap-8 py-8 sm:py-12 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
                <Prose html={page.body} className="prose-lg" />
                <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                    {shownFacts.length > 0 && (
                        <Card className="p-5">
                            <h2 className="text-base font-bold">At a glance</h2>
                            <dl className="mt-3 divide-y divide-line">
                                {shownFacts.map((f) => (
                                    <div key={f.label} className="py-3">
                                        <dt className="text-sm text-muted">{f.label}</dt>
                                        <dd className="font-semibold text-forest-950">{f.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </Card>
                    )}
                    <Card className="p-2">
                        <ul>
                            {links.map(({ label, href, icon: Icon }) => (
                                <li key={href}>
                                    <Link href={href} className="flex min-h-12 items-center gap-3 rounded-xl px-3 hover:bg-cream">
                                        <Icon className="size-5 text-forest-600" aria-hidden />
                                        <span className="flex-1 font-medium">{label}</span>
                                        <ArrowRight className="size-4 text-forest-300" aria-hidden />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Card>
                    <ButtonLink href="/contact" full size="lg">
                        Contact us
                    </ButtonLink>
                </aside>
            </div>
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
        </>
    );
}
