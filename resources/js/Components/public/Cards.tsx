import { Link } from '@inertiajs/react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { Badge } from '@/Components/ui/Misc';
import { CategoryIcon, Media } from '@/Components/ui/Media';
import type { BrandCardData, CategoryData, OfficeData, PressCardData, ProductCardData } from '@/Types';
import { cn, displayPhone, formatDate, telHref } from '@/Utils';


export function ProductCard({ product, className }: { product: ProductCardData; className?: string }) {
    return (
        <Link
            href={`/products/${product.slug}`}
            className={cn('group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card transition-shadow hover:shadow-raised', className)}
        >
            <Media
                src={product.image}
                alt={product.name}
                icon={product.category?.icon ?? null}
                className="aspect-[4/3]"
                imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
                {product.category && <p className="text-[0.7rem] font-bold uppercase tracking-wider text-gold-700">{product.category.name}</p>}
                <h3 className="line-clamp-2 text-[0.95rem] font-bold leading-snug sm:text-base">{product.name}</h3>
                {product.summary && (
                    <p className="line-clamp-2 text-[0.8rem] leading-snug text-muted sm:text-sm" title={product.summary}>
                        {product.summary}
                    </p>
                )}
                <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-forest-700">
                    Details <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
            </div>
        </Link>
    );
}

/** Photo tile for a product category; falls back to the icon card when no photo is set. */
export function CategoryTile({ category, className, large }: { category: CategoryData; className?: string; large?: boolean }) {
    if (!category.image) return <CategoryCard category={category} />;
    return (
        <Link
            href={`/products/category/${category.slug}`}
            className={cn('group relative flex overflow-hidden rounded-[var(--radius-card)] bg-forest-900 shadow-card sm:min-h-64', large ? 'min-h-56' : 'min-h-44', className)}
        >
            <img src={category.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute inset-0 bg-forest-950/25 transition-colors group-hover:bg-forest-950/10" aria-hidden />
            <span className={cn('relative mt-auto w-full bg-forest-950/85 sm:p-5', large ? 'p-4' : 'p-3')}>
                <span className="flex items-center justify-between gap-3">
                    <span className="min-w-0">
                        <span className={cn('block font-heading font-extrabold leading-tight text-white', large ? 'text-xl sm:text-2xl' : 'text-[0.95rem] sm:text-lg')}>{category.name}</span>
                        {category.count !== null && <span className={cn('mt-0.5 block text-gold-300', large ? 'text-sm' : 'text-xs sm:text-sm')}>{category.count} products</span>}
                        {large && category.summary && <span className="mt-2 hidden max-w-md text-sm text-forest-100 sm:block">{category.summary}</span>}
                    </span>
                    <span className={cn('size-10 shrink-0 items-center justify-center rounded-full bg-gold-400 text-forest-950 transition-transform group-hover:translate-x-0.5', large ? 'flex' : 'hidden sm:flex')}>
                        <ArrowRight className="size-5" aria-hidden />
                    </span>
                </span>
            </span>
        </Link>
    );
}

export function CategoryCard({ category }: { category: CategoryData }) {
    return (
        <Link href={`/products/category/${category.slug}`} className="group flex h-full gap-4 rounded-[var(--radius-card)] border border-line bg-white p-4 shadow-card transition-shadow hover:shadow-raised sm:flex-col sm:p-5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 transition-colors group-hover:bg-forest-900 group-hover:text-gold-300">
                <CategoryIcon icon={category.icon} className="size-6" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                    <span className="font-heading text-base font-bold text-forest-950 sm:text-lg">{category.name}</span>
                    {category.count !== null && <span className="shrink-0 text-sm text-muted">{category.count}</span>}
                </span>
                {category.summary && <span className="mt-1 line-clamp-2 block text-sm text-muted">{category.summary}</span>}
            </span>
        </Link>
    );
}

export function BrandCard({ brand }: { brand: BrandCardData }) {
    return (
        <Link href={`/brands/${brand.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card transition-shadow hover:shadow-raised">
            <div className="relative">
                <Media src={brand.cover} alt="" className="aspect-[16/9]" icon={brand.type === 'restaurant' ? 'package' : brand.type === 'spices' ? 'leaf' : 'sprout'} />
                <div className="absolute -bottom-7 left-4 flex size-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-forest-900 font-heading text-xl font-extrabold text-gold-300 shadow-card">
                    {brand.logo ? <img src={brand.logo} alt="" className="size-full object-contain p-1" /> : brand.name.slice(0, 2).toUpperCase()}
                </div>
            </div>
            <div className="flex flex-1 flex-col p-4 pt-10">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold">{brand.name}</h3>
                    <Badge tone="gold">{brand.typeLabel}</Badge>
                </div>
                {brand.tagline && <p className="mt-1 text-sm font-medium text-forest-700">{brand.tagline}</p>}
                {brand.summary && <p className="mt-2 line-clamp-3 text-sm text-muted">{brand.summary}</p>}
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-forest-700">
                    Explore {brand.name} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
            </div>
        </Link>
    );
}

export function OfficeCard({ office }: { office: OfficeData }) {
    return (
        <article className="flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold text-forest-600">
                        {office.country}
                        {office.city && office.city !== office.country ? ` · ${office.city}` : ''}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold">{office.name}</h3>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-xs font-bold tracking-wide text-forest-800" aria-hidden>
                    {office.country_code}
                </span>
            </div>
            {office.is_headquarters && <Badge className="mt-2 self-start">Head office</Badge>}
            {office.address && (
                <p className="mt-3 flex gap-2 text-sm leading-relaxed text-muted">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-forest-500" aria-hidden />
                    {office.map_url ? (
                        <a href={office.map_url} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                            {office.address}
                        </a>
                    ) : (
                        office.address
                    )}
                </p>
            )}
            <div className="mt-auto flex flex-col gap-1 pt-3">
                {office.phone && (
                    <a href={telHref(office.phone)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-800">
                        <Phone className="size-4" aria-hidden /> {displayPhone(office.phone)}
                    </a>
                )}
                {office.email && (
                    <a href={`mailto:${office.email}`} className="inline-flex min-h-11 items-center gap-2 break-all text-sm font-semibold text-forest-800">
                        <Mail className="size-4 shrink-0" aria-hidden /> {office.email}
                    </a>
                )}
            </div>
        </article>
    );
}

export function PressCard({ release }: { release: PressCardData }) {
    return (
        <Link href={`/press-releases/${release.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card hover:shadow-raised">
            <Media src={release.cover} alt="" className="aspect-[16/9]" icon="sprout" />
            <div className="flex flex-1 flex-col p-4">
                {release.publishedAt && (
                    <time dateTime={release.publishedAt} className="text-sm text-muted">
                        {formatDate(release.publishedAt)}
                    </time>
                )}
                <h3 className="mt-1 line-clamp-3 text-base font-bold group-hover:underline">{release.title}</h3>
                {release.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{release.excerpt}</p>}
            </div>
        </Link>
    );
}
