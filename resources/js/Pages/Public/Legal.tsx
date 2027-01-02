import { Link, usePage } from '@inertiajs/react';
import { PageHeader } from '@/Components/public/PageHeader';
import { Prose } from '@/Components/ui/Misc';
import type { PageContent } from '@/Types';
import { formatDate } from '@/Utils';

export default function Legal({ page }: { page: PageContent }) {
    // Several placeholder photos are Creative Commons licensed and must credit their authors.
    const isTerms = usePage().url.startsWith('/terms-and-conditions');
    return (
        <>
            <PageHeader title={page.title} intro={page.summary} back="/more" crumbs={[{ label: 'Home', href: '/' }, { label: page.title }]} />
            <div className="container-page py-8 sm:py-12">
                <div className="max-w-3xl">
                    <Prose html={page.body} />
                    {isTerms && (
                        <p className="mt-8 text-sm text-muted">
                            Some photographs on this website are used under Creative Commons licences.{' '}
                            <Link href="/credits" className="font-semibold text-forest-700 underline underline-offset-2">
                                See photo credits
                            </Link>
                            .
                        </p>
                    )}
                    {page.updatedAt && <p className="mt-8 text-sm text-muted">Last updated {formatDate(page.updatedAt)}</p>}
                </div>
            </div>
        </>
    );
}
