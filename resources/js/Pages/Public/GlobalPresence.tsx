import { Globe } from 'lucide-react';
import { OfficeCard } from '@/Components/public/Cards';
import { PageHeader } from '@/Components/public/PageHeader';
import { ButtonLink } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/Misc';
import type { OfficeData } from '@/Types';

export default function GlobalPresence({ offices }: { offices: OfficeData[] }) {
    return (
        <>
            <PageHeader
                title="Global presence"
                intro="Where to find us and who to contact in each market."
                back="/more"
                crumbs={[{ label: 'Home', href: '/' }, { label: 'Global presence' }]}
            />
            <div className="container-page space-y-10 py-8 sm:py-12">
                {offices.length === 0 ? (
                    <EmptyState icon={<Globe />} title="Office details coming soon" action={<ButtonLink href="/contact">Contact us</ButtonLink>}>
                        In the meantime, send us a message and our team will reply.
                    </EmptyState>
                ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {offices.map((o) => (
                            <li key={o.id}>
                                <OfficeCard office={o} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}
