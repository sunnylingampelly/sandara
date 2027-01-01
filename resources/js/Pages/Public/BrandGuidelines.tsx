import { Download, FileText } from 'lucide-react';
import { PageHeader } from '@/Components/public/PageHeader';
import { ButtonLink } from '@/Components/ui/Button';
import { Card, Prose } from '@/Components/ui/Misc';
import type { PageContent } from '@/Types';

export default function BrandGuidelines({ page }: { page: PageContent }) {
    return (
        <>
            <PageHeader title={page.title} intro={page.summary} back="/more" crumbs={[{ label: 'Home', href: '/' }, { label: page.title }]} />
            <div className="container-page grid gap-8 py-8 sm:py-12 lg:grid-cols-[1.6fr_1fr]">
                <Prose html={page.body} />
                <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
                    <Card className="p-5">
                        <h2 className="text-base font-bold">Downloads</h2>
                        {page.attachments.length > 0 ? (
                            <ul className="mt-3 space-y-2">
                                {page.attachments.map((a) => (
                                    <li key={a.url}>
                                        <ButtonLink href={a.url} variant="secondary" full className="justify-start" icon={<Download className="size-5 text-forest-600" aria-hidden />}>
                                            {a.label}
                                        </ButtonLink>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-2 flex gap-2 text-sm text-muted">
                                <FileText className="size-5 shrink-0" aria-hidden /> Logo files and guideline documents are available on request.
                            </p>
                        )}
                    </Card>
                    <ButtonLink href="/contact" full>
                        Request brand assets
                    </ButtonLink>
                </aside>
            </div>
        </>
    );
}
