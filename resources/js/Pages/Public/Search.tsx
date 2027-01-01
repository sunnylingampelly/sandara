import { Link, router } from '@inertiajs/react';
import { Search as SearchIcon, SearchX } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { BrandCard, CategoryCard, PressCard, ProductCard } from '@/Components/public/Cards';
import { PageHeader } from '@/Components/public/PageHeader';
import { ButtonLink } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/Misc';
import type { BrandCardData, CategoryData, PressCardData, ProductCardData } from '@/Types';

interface Props {
    q: string;
    products: ProductCardData[];
    categories: CategoryData[];
    brands: BrandCardData[];
    press: PressCardData[];
    popular: string[];
}

export default function Search({ q, products, categories, brands, press, popular }: Props) {
    const [term, setTerm] = useState(q);
    const total = products.length + categories.length + brands.length + press.length;
    const submit = (e: FormEvent) => {
        e.preventDefault();
        router.get('/search', term.trim() ? { q: term.trim() } : {});
    };

    return (
        <>
            <PageHeader title="Search" back="/products">
                <form onSubmit={submit} role="search" className="relative mt-4 max-w-2xl">
                    <label htmlFor="search-page-input" className="sr-only">
                        Search
                    </label>
                    <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
                    <input
                        id="search-page-input"
                        type="search"
                        value={term}
                        onChange={(e) => setTerm(e.target.value)}
                        placeholder="Search products, brands and news"
                        enterKeyHint="search"
                        autoFocus={!q}
                        className="block min-h-14 w-full rounded-2xl border border-line bg-white pl-12 pr-4 text-base focus:border-forest-500 focus:outline-none focus:ring-3 focus:ring-forest-100"
                    />
                </form>
            </PageHeader>
            <div className="container-page space-y-10 py-8">
                {!q && popular.length > 0 && (
                    <section aria-labelledby="popular-title">
                        <h2 id="popular-title" className="mb-3 font-bold">
                            Popular searches
                        </h2>
                        <ul className="flex flex-wrap gap-2">
                            {popular.map((p) => (
                                <li key={p}>
                                    <Link href={`/search?q=${encodeURIComponent(p)}`} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-sm font-medium hover:border-forest-200">
                                        {p}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                {q && total === 0 && (
                    <EmptyState icon={<SearchX />} title={`No results for “${q}”`} action={<ButtonLink href="/quote">Ask us to source it</ButtonLink>}>
                        Try a different spelling, or send us a quotation request. We supply many products that are not listed online.
                    </EmptyState>
                )}
                {q && total > 0 && (
                    <p className="text-muted" aria-live="polite">
                        {total} results for “{q}”
                    </p>
                )}
                {categories.length > 0 && (
                    <section aria-labelledby="r-cat">
                        <h2 id="r-cat" className="mb-3 text-xl font-bold">Categories</h2>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{categories.map((c) => <CategoryCard key={c.id} category={c} />)}</div>
                    </section>
                )}
                {products.length > 0 && (
                    <section aria-labelledby="r-prod">
                        <h2 id="r-prod" className="mb-3 text-xl font-bold">Products</h2>
                        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {products.map((p) => (
                                <li key={p.id}>
                                    <ProductCard product={p} />
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                {brands.length > 0 && (
                    <section aria-labelledby="r-brand">
                        <h2 id="r-brand" className="mb-3 text-xl font-bold">Brands</h2>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{brands.map((b) => <BrandCard key={b.id} brand={b} />)}</div>
                    </section>
                )}
                {press.length > 0 && (
                    <section aria-labelledby="r-press">
                        <h2 id="r-press" className="mb-3 text-xl font-bold">News</h2>
                        <div className="grid gap-4 sm:grid-cols-3">{press.map((r) => <PressCard key={r.id} release={r} />)}</div>
                    </section>
                )}
            </div>
        </>
    );
}
