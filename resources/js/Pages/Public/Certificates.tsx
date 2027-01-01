import { BadgeCheck, Download, FileClock } from 'lucide-react';
import { PageHeader } from '@/Components/public/PageHeader';
import { ButtonLink } from '@/Components/ui/Button';
import { Badge, EmptyState } from '@/Components/ui/Misc';
import { formatDate } from '@/Utils';

interface Certificate {
    id: number;
    title: string;
    issuer: string | null;
    country: string | null;
    type: string;
    typeLabel: string;
    reference: string | null;
    issuedOn: string | null;
    description: string | null;
    image: string | null;
    document: string | null;
    entity: string | null;
}

export default function Certificates({ certificates }: { certificates: Certificate[] }) {
    return (
        <>
            <PageHeader
                title="Certificates and registrations"
                intro="Food safety certification and company registrations held by SANDARA Aung Co., Limited."
                back="/more"
                crumbs={[{ label: 'Home', href: '/' }, { label: 'Certificates' }]}
            />
            <div className="container-page py-8 sm:py-12">
                {certificates.length === 0 && <EmptyState icon={<BadgeCheck />} title="Certificates coming soon" />}
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {certificates.map((c) => (
                        <li key={c.id} className="flex flex-col rounded-[var(--radius-card)] border border-line bg-white shadow-card">
                            {c.image ? (
                                <img src={c.image} alt={c.title} className="aspect-[4/3] w-full rounded-t-[var(--radius-card)] bg-cream-200 object-contain p-3" loading="lazy" />
                            ) : (
                                <div className="flex aspect-[5/2] items-center justify-center rounded-t-[var(--radius-card)] bg-forest-50 text-forest-600">
                                    <BadgeCheck className="size-12" aria-hidden />
                                </div>
                            )}
                            <div className="flex flex-1 flex-col p-5">
                                <div className="flex flex-wrap gap-2">
                                    <Badge tone={c.type === 'quality' ? 'gold' : 'green'}>{c.typeLabel}</Badge>
                                    {c.country && <Badge tone="gray">{c.country}</Badge>}
                                </div>
                                <h2 className="mt-3 text-lg font-bold">{c.title}</h2>
                                {c.entity && <p className="text-sm text-muted">{c.entity}</p>}
                                {c.description && <p className="mt-2 text-sm text-muted">{c.description}</p>}
                                {(c.issuer || c.reference || c.issuedOn) && (
                                    <dl className="mt-3 space-y-1 text-sm">
                                        {c.issuer && (
                                            <div className="flex gap-2">
                                                <dt className="text-muted">Issued by:</dt>
                                                <dd>{c.issuer}</dd>
                                            </div>
                                        )}
                                        {c.reference && (
                                            <div className="flex gap-2">
                                                <dt className="text-muted">Number:</dt>
                                                <dd>{c.reference}</dd>
                                            </div>
                                        )}
                                        {c.issuedOn && (
                                            <div className="flex gap-2">
                                                <dt className="text-muted">Issued:</dt>
                                                <dd>{formatDate(c.issuedOn)}</dd>
                                            </div>
                                        )}
                                    </dl>
                                )}
                                <div className="mt-auto pt-4">
                                    {c.document ? (
                                        <ButtonLink href={c.document} variant="secondary" full icon={<Download className="size-5" aria-hidden />}>
                                            View certificate
                                        </ButtonLink>
                                    ) : (
                                        <p className="flex items-center gap-2 text-sm text-muted">
                                            <FileClock className="size-4" aria-hidden /> Copy available on request
                                        </p>
                                    )}
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}
