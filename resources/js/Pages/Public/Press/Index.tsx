import { Newspaper } from 'lucide-react';
import { PressCard } from '@/Components/public/Cards';
import { PageHeader } from '@/Components/public/PageHeader';
import { ButtonLink } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/Misc';
import { Pagination } from '@/Components/ui/Pagination';
import type { Paginated, PressCardData } from '@/Types';

export default function PressIndex({ releases }: { releases: Paginated<PressCardData> }) {
    return (
        <>
            <PageHeader title="Press releases" intro="News and announcements from SANDARA Aung Co., Limited." back="/more" crumbs={[{ label: 'Home', href: '/' }, { label: 'Press releases' }]} />
            <div className="container-page py-8 sm:py-12">
                {releases.data.length === 0 ? (
                    <EmptyState icon={<Newspaper />} title="No press releases yet" action={<ButtonLink href="/contact" variant="secondary">Media enquiries</ButtonLink>}>
                        Company news and announcements will be published here.
                    </EmptyState>
                ) : (
                    <>
                        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {releases.data.map((r) => (
                                <li key={r.id}>
                                    <PressCard release={r} />
                                </li>
                            ))}
                        </ul>
                        <Pagination meta={releases} className="mt-8" />
                    </>
                )}
            </div>
        </>
    );
}
