import { PageHeader } from '@/Components/public/PageHeader';
import { Prose } from '@/Components/ui/Misc';
import type { PageContent } from '@/Types';
import { formatDate } from '@/Utils';

export default function Legal({ page }: { page: PageContent }) {
    return (
        <>
            <PageHeader title={page.title} intro={page.summary} back="/more" crumbs={[{ label: 'Home', href: '/' }, { label: page.title }]} />
            <div className="container-page py-8 sm:py-12">
                <div className="max-w-3xl">
                    <Prose html={page.body} />
                    {page.updatedAt && <p className="mt-8 text-sm text-muted">Last updated {formatDate(page.updatedAt)}</p>}
                </div>
            </div>
        </>
    );
}
