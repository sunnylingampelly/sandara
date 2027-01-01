import { Images } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/Components/public/PageHeader';
import { Lightbox } from '@/Components/ui/Lightbox';
import { EmptyState } from '@/Components/ui/Misc';
import type { Option } from '@/Types';
import { cn } from '@/Utils';

interface Item {
    id: number;
    title: string;
    caption: string | null;
    category: string;
    url: string;
}

export default function Gallery({ items, categories }: { items: Item[]; categories: Option[] }) {
    const [filter, setFilter] = useState<string>('all');
    const [viewer, setViewer] = useState<number | null>(null);
    const used = categories.filter((c) => items.some((i) => i.category === c.value));
    const visible = useMemo(() => (filter === 'all' ? items : items.filter((i) => i.category === filter)), [items, filter]);

    return (
        <>
            <PageHeader title="Gallery" intro="Our products, facilities, offices and events." back="/more" crumbs={[{ label: 'Home', href: '/' }, { label: 'Gallery' }]} />
            <div className="container-page py-6 sm:py-10">
                {items.length === 0 ? (
                    <EmptyState icon={<Images />} title="Photos coming soon">
                        We are preparing photographs of our products, processing facilities and team.
                    </EmptyState>
                ) : (
                    <>
                        {used.length > 1 && (
                            <div role="group" aria-label="Filter photos" className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4">
                                {[{ value: 'all', label: 'All' }, ...used].map((c) => (
                                    <button
                                        key={c.value}
                                        type="button"
                                        aria-pressed={filter === c.value}
                                        onClick={() => setFilter(String(c.value))}
                                        className={cn('min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold', filter === c.value ? 'border-forest-900 bg-forest-900 text-white' : 'border-line bg-white')}
                                    >
                                        {c.label}
                                    </button>
                                ))}
                            </div>
                        )}
                        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                            {visible.map((item, i) => (
                                <li key={item.id}>
                                    <button type="button" onClick={() => setViewer(i)} className="group block w-full overflow-hidden rounded-xl bg-cream-200 text-left" aria-label={`Open ${item.title}`}>
                                        <img src={item.url} alt={item.title} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
            <Lightbox images={visible.map((i) => ({ url: i.url, alt: i.title, caption: i.caption ?? i.title }))} index={viewer} onClose={() => setViewer(null)} onIndexChange={setViewer} />
        </>
    );
}
