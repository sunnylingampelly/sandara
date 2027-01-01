import { Award, ExternalLink } from 'lucide-react';
import { PageHeader } from '@/Components/public/PageHeader';
import { EmptyState } from '@/Components/ui/Misc';

interface Achievement {
    id: number;
    title: string;
    year: number | null;
    awarded_by: string | null;
    description: string | null;
    image_url: string | null;
    link_url: string | null;
}

export default function Achievements({ achievements }: { achievements: Achievement[] }) {
    return (
        <>
            <PageHeader title="Achievements" intro="Recognition for SANDARA Aung Co., Limited’s work in agricultural trade." back="/more" crumbs={[{ label: 'Home', href: '/' }, { label: 'Achievements' }]} />
            <div className="container-page py-8 sm:py-12">
                {achievements.length === 0 ? (
                    <EmptyState icon={<Award />} title="No achievements published yet" />
                ) : (
                    <ol className="relative space-y-6 border-l-2 border-forest-100 pl-6 sm:pl-8">
                        {achievements.map((a) => (
                            <li key={a.id} className="relative">
                                <span className="absolute -left-[2.15rem] top-5 flex size-8 items-center justify-center rounded-full bg-gold-400 text-forest-950 sm:-left-[2.65rem]" aria-hidden>
                                    <Award className="size-4" />
                                </span>
                                <article className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card sm:grid-cols-[1fr_12rem]">
                                    <div>
                                        {a.year && <p className="font-heading text-sm font-bold text-gold-700">{a.year}</p>}
                                        <h2 className="text-xl font-bold">{a.title}</h2>
                                        {a.awarded_by && <p className="font-medium text-forest-700">{a.awarded_by}</p>}
                                        {a.description && <p className="mt-2 text-muted">{a.description}</p>}
                                        {a.link_url && (
                                            <a href={a.link_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-forest-700 hover:underline">
                                                Read more <ExternalLink className="size-4" aria-hidden />
                                            </a>
                                        )}
                                    </div>
                                    {a.image_url && <img src={a.image_url} alt={a.title} className="w-full rounded-xl object-cover" loading="lazy" />}
                                </article>
                            </li>
                        ))}
                    </ol>
                )}
            </div>
        </>
    );
}
