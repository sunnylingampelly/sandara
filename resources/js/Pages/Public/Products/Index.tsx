import { Link, router } from '@inertiajs/react';
import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { ProductCard } from '@/Components/public/Cards';
import { PageHeader } from '@/Components/public/PageHeader';
import { Button, ButtonLink } from '@/Components/ui/Button';
import { Select } from '@/Components/ui/Form';
import { CategoryIcon } from '@/Components/ui/Media';
import { EmptyState } from '@/Components/ui/Misc';
import { Pagination } from '@/Components/ui/Pagination';
import { Sheet } from '@/Components/ui/Sheet';
import type { CategoryData, Paginated, ProductCardData } from '@/Types';
import { cn, pluralize } from '@/Utils';

interface Props {
    title: string;
    intro: string;
    activeCategory: string | null;
    filters: { q: string; brand: string; sort: string };
    products: Paginated<ProductCardData>;
    categories: CategoryData[];
    brands: { id: number; name: string; slug: string }[];
}

const sorts = [
    { value: 'featured', label: 'Recommended' },
    { value: 'name', label: 'Name (A–Z)' },
    { value: 'newest', label: 'Newest' },
];

export default function ProductsIndex({ title, intro, activeCategory, filters, products, categories, brands }: Props) {
    const [q, setQ] = useState(filters.q);
    const [sheetOpen, setSheetOpen] = useState(false);
    const [draft, setDraft] = useState({ brand: filters.brand, sort: filters.sort });
    const basePath = activeCategory ? `/products/category/${activeCategory}` : '/products';

    const visit = (params: Partial<typeof filters>, path = basePath) => {
        const next = { ...filters, q, ...params };
        const query = Object.fromEntries(Object.entries(next).filter(([k, v]) => v && !(k === 'sort' && v === 'featured')));
        router.get(path, query, { preserveState: true, preserveScroll: path === basePath, replace: true });
    };

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        visit({ q });
    };

    const activeFilters = [filters.brand && brands.find((b) => b.slug === filters.brand)?.name, filters.q && `“${filters.q}”`].filter(Boolean) as string[];

    return (
        <>
            <PageHeader
                title={title}
                intro={intro}
                back={activeCategory ? '/products' : '/'}
                image={categories.find((c) => c.slug === activeCategory)?.image ?? null}
                crumbs={[{ label: 'Home', href: '/' }, { label: 'Products', href: '/products' }, ...(activeCategory ? [{ label: title }] : [])]}
            />

            {/* Category chips */}
            <div className="sticky top-16 z-30 border-b border-line bg-white/95 backdrop-blur lg:top-[4.5rem]">
                <nav aria-label="Product categories" className="container-page no-scrollbar flex gap-2 overflow-x-auto py-3">
                    {[{ slug: null as string | null, name: 'All products', icon: 'sprout' }, ...categories].map((c) => {
                        const on = c.slug === activeCategory;
                        return (
                            <Link
                                key={c.slug ?? 'all'}
                                href={c.slug ? `/products/category/${c.slug}` : '/products'}
                                aria-current={on ? 'page' : undefined}
                                preserveScroll
                                className={cn(
                                    'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors',
                                    on ? 'border-forest-900 bg-forest-900 text-white' : 'border-line bg-white text-forest-900 hover:border-forest-200',
                                )}
                            >
                                <CategoryIcon icon={c.icon} className="size-4" />
                                {c.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="container-page py-6 sm:py-8">
                {/* Toolbar */}
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <form onSubmit={submitSearch} role="search" className="relative flex-1">
                        <label htmlFor="product-search" className="sr-only">
                            Search products
                        </label>
                        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
                        <input
                            id="product-search"
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder={`Search ${activeCategory ? title.toLowerCase() : 'products'}`}
                            enterKeyHint="search"
                            className="block min-h-12 w-full rounded-xl border border-line bg-white pl-12 pr-4 text-base focus:border-forest-500 focus:outline-none focus:ring-3 focus:ring-forest-100"
                        />
                    </form>
                    <div className="hidden items-center gap-2 sm:flex">
                        {brands.length > 0 && (
                            <Select aria-label="Filter by brand" value={filters.brand} onChange={(e) => visit({ brand: e.target.value })} className="w-48">
                                <option value="">All brands</option>
                                {brands.map((b) => (
                                    <option key={b.slug} value={b.slug}>
                                        {b.name}
                                    </option>
                                ))}
                            </Select>
                        )}
                        <Select aria-label="Sort products" value={filters.sort} onChange={(e) => visit({ sort: e.target.value })} className="w-44">
                            {sorts.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </Select>
                    </div>
                    <Button variant="secondary" className="sm:hidden" icon={<SlidersHorizontal className="size-5" aria-hidden />} onClick={() => setSheetOpen(true)}>
                        Filter and sort{activeFilters.length > 0 ? ` (${activeFilters.length})` : ''}
                    </Button>
                </div>

                <div className="mb-4 flex flex-wrap items-center gap-2" aria-live="polite">
                    <p className="text-sm text-muted">{pluralize(products.total, 'product')}</p>
                    {activeFilters.length > 0 && (
                        <button
                            type="button"
                            onClick={() => {
                                setQ('');
                                router.get(basePath, {}, { preserveScroll: true });
                            }}
                            className="inline-flex min-h-9 items-center gap-1 rounded-full bg-forest-50 px-3 text-sm font-semibold text-forest-800"
                        >
                            {activeFilters.join(' · ')} <X className="size-4" aria-label="Clear filters" />
                        </button>
                    )}
                </div>

                {products.data.length > 0 ? (
                    <>
                        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {products.data.map((p) => (
                                <li key={p.id}>
                                    <ProductCard product={p} />
                                </li>
                            ))}
                        </ul>
                        <Pagination meta={products} className="mt-8" />
                    </>
                ) : (
                    <EmptyState icon={<PackageSearch />} title="No products found" action={<ButtonLink href="/quote">Ask us about this product</ButtonLink>}>
                        We may still be able to source it. Send us a quotation request and our team will check availability.
                    </EmptyState>
                )}
            </div>

            <Sheet
                open={sheetOpen}
                onClose={() => setSheetOpen(false)}
                title="Filter and sort"
                footer={
                    <div className="grid grid-cols-2 gap-2">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setDraft({ brand: '', sort: 'featured' });
                            }}
                        >
                            Reset
                        </Button>
                        <Button
                            onClick={() => {
                                setSheetOpen(false);
                                visit(draft);
                            }}
                        >
                            Show results
                        </Button>
                    </div>
                }
            >
                <fieldset className="mb-6">
                    <legend className="mb-2 font-semibold">Sort by</legend>
                    <div className="space-y-1">
                        {sorts.map((s) => (
                            <label key={s.value} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-cream">
                                <input type="radio" name="sort" value={s.value} checked={draft.sort === s.value} onChange={() => setDraft((d) => ({ ...d, sort: s.value }))} className="size-5 accent-forest-900" />
                                {s.label}
                            </label>
                        ))}
                    </div>
                </fieldset>
                {brands.length > 0 && (
                    <fieldset>
                        <legend className="mb-2 font-semibold">Brand</legend>
                        <div className="space-y-1">
                            {[{ slug: '', name: 'All brands' }, ...brands].map((b) => (
                                <label key={b.slug || 'all'} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-cream">
                                    <input type="radio" name="brand" value={b.slug} checked={draft.brand === b.slug} onChange={() => setDraft((d) => ({ ...d, brand: b.slug }))} className="size-5 accent-forest-900" />
                                    {b.name}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                )}
            </Sheet>
        </>
    );
}
