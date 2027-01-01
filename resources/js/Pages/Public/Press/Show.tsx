import { PressCard } from '@/Components/public/Cards';
import { PageHeader } from '@/Components/public/PageHeader';
import { Prose } from '@/Components/ui/Misc';
import type { PressCardData } from '@/Types';
import { formatDate } from '@/Utils';

export default function PressShow({ release, more }: { release: PressCardData & { body: string | null }; more: PressCardData[] }) {
    return (
        <>
            <PageHeader
                title={release.title}
                eyebrow={release.publishedAt ? <time dateTime={release.publishedAt}>{formatDate(release.publishedAt)}</time> : undefined}
                back="/press-releases"
                crumbs={[{ label: 'Home', href: '/' }, { label: 'Press releases', href: '/press-releases' }, { label: release.title }]}
            />
            <article className="container-page py-8 sm:py-12">
                <div className="max-w-3xl">
                    {release.cover && <img src={release.cover} alt="" className="mb-8 aspect-[16/9] w-full rounded-[var(--radius-card)] object-cover" />}
                    {release.excerpt && <p className="mb-6 text-lg font-medium leading-relaxed text-ink">{release.excerpt}</p>}
                    <Prose html={release.body} className="prose-lg" />
                </div>
            </article>
            {more.length > 0 && (
                <section className="border-t border-line bg-white py-10" aria-labelledby="more-news">
                    <div className="container-page">
                        <h2 id="more-news" className="mb-5 text-2xl font-extrabold">
                            More news
                        </h2>
                        <ul className="grid gap-4 sm:grid-cols-3">
                            {more.map((r) => (
                                <li key={r.id}>
                                    <PressCard release={r} />
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
        </>
    );
}
