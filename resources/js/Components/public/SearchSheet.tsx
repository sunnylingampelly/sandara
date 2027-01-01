import { Link, router } from '@inertiajs/react';
import { ArrowRight, LoaderCircle, Search } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Sheet } from '@/Components/ui/Sheet';
import { useDebounce } from '@/Hooks/useDebounce';
import { useSite } from '@/Hooks/useShared';
import { CategoryIcon } from '@/Components/ui/Media';

interface Suggestion {
    id: number;
    name: string;
    slug: string;
    category: string | null;
}

export async function fetchSuggestions(q: string, signal?: AbortSignal): Promise<Suggestion[]> {
    const res = await fetch(`/api/products/suggest?q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' }, signal });
    if (!res.ok) return [];
    return ((await res.json()) as { data: Suggestion[] }).data;
}

export function SearchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
    const site = useSite();
    const [q, setQ] = useState('');
    const term = useDebounce(q.trim(), 200);
    const [results, setResults] = useState<Suggestion[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (term.length < 2) {
            setResults([]);
            return;
        }
        const controller = new AbortController();
        setLoading(true);
        fetchSuggestions(term, controller.signal)
            .then(setResults)
            .catch(() => undefined)
            .finally(() => setLoading(false));
        return () => controller.abort();
    }, [term]);

    useEffect(() => router.on('navigate', () => onClose()), [onClose]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (q.trim()) router.get('/search', { q: q.trim() });
    };

    return (
        <Sheet open={open} onClose={onClose} title="Search products">
            <form onSubmit={submit} role="search" className="relative">
                <label htmlFor="site-search" className="sr-only">
                    Search products
                </label>
                <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
                <input
                    id="site-search"
                    data-autofocus
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="e.g. ginger, tamarind, dried shrimp"
                    autoComplete="off"
                    enterKeyHint="search"
                    className="block min-h-14 w-full rounded-2xl border border-line bg-cream pl-12 pr-12 text-base focus:border-forest-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-forest-100"
                />
                {loading && <LoaderCircle className="absolute right-4 top-1/2 size-5 -translate-y-1/2 animate-spin text-muted" aria-hidden />}
            </form>

            <div className="mt-4" aria-live="polite">
                {term.length >= 2 ? (
                    results.length > 0 ? (
                        <ul className="divide-y divide-line">
                            {results.map((r) => (
                                <li key={r.id}>
                                    <Link href={`/products/${r.slug}`} className="flex min-h-14 items-center justify-between gap-3 py-2">
                                        <span>
                                            <span className="block font-semibold text-forest-950">{r.name}</span>
                                            {r.category && <span className="block text-sm text-muted">{r.category}</span>}
                                        </span>
                                        <ArrowRight className="size-4 text-forest-300" aria-hidden />
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link href={`/search?q=${encodeURIComponent(q.trim())}`} className="flex min-h-12 items-center gap-2 py-2 text-sm font-semibold text-forest-700">
                                    See all results for “{q.trim()}” <ArrowRight className="size-4" aria-hidden />
                                </Link>
                            </li>
                        </ul>
                    ) : (
                        !loading && (
                            <p className="py-6 text-center text-muted">
                                No products match “{term}”. <Link href="/quote" className="font-semibold text-forest-700 underline">Ask us anyway</Link>: we source many items on request.
                            </p>
                        )
                    )
                ) : (
                    <div>
                        <h3 className="mb-2 text-sm font-semibold text-muted">Browse by category</h3>
                        <ul className="grid gap-2 sm:grid-cols-2">
                            {site.nav.categories.map((c) => (
                                <li key={c.slug}>
                                    <Link href={`/products/category/${c.slug}`} className="flex min-h-12 items-center gap-3 rounded-xl border border-line px-3 hover:bg-cream">
                                        <CategoryIcon icon={c.icon} className="size-5 text-forest-600" />
                                        <span className="font-medium">{c.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </Sheet>
    );
}
