import { Check, ExternalLink } from 'lucide-react';
import { BrandCard, ProductCard } from '@/Components/public/Cards';
import { PageHeader } from '@/Components/public/PageHeader';
import { SocialIcon } from '@/Components/public/SocialIcon';
import { ButtonLink } from '@/Components/ui/Button';
import { Media } from '@/Components/ui/Media';
import { Badge, Card, Prose } from '@/Components/ui/Misc';
import type { BrandCardData, ProductCardData } from '@/Types';

interface Props {
    brand: BrandCardData & { description: string | null; highlights: string[]; website: string | null; facebook: string | null; instagram: string | null };
    products: ProductCardData[];
    otherBrands: BrandCardData[];
}

export default function BrandShow({ brand, products, otherBrands }: Props) {
    return (
        <>
            <PageHeader
                title={brand.name}
                eyebrow={<Badge tone="gold">{brand.typeLabel}</Badge>}
                intro={brand.tagline}
                back="/brands"
                crumbs={[{ label: 'Home', href: '/' }, { label: 'Brands', href: '/brands' }, { label: brand.name }]}
            />
            <div className="container-page grid gap-8 py-8 sm:py-12 lg:grid-cols-[1.4fr_1fr]">
                <div className="space-y-6">
                    {brand.cover && <Media src={brand.cover} alt={brand.name} className="aspect-[16/9] rounded-[var(--radius-card)]" eager />}
                    {brand.summary && <p className="text-lg leading-relaxed text-ink">{brand.summary}</p>}
                    <Prose html={brand.description} />
                </div>
                <aside className="space-y-4">
                    <Card className="p-5">
                        <div className="flex items-center gap-4">
                            <div className="flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-forest-900 font-heading text-xl font-extrabold text-gold-300">
                                {brand.logo ? <img src={brand.logo} alt={`${brand.name} logo`} className="size-full object-contain p-1" /> : brand.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-bold">{brand.name}</p>
                                {brand.foundedYear && <p className="text-sm text-muted">Since {brand.foundedYear}</p>}
                            </div>
                        </div>
                        {brand.highlights.length > 0 && (
                            <ul className="mt-5 space-y-2">
                                {brand.highlights.map((h) => (
                                    <li key={h} className="flex gap-2 text-sm">
                                        <Check className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden />
                                        {h}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <div className="mt-5 flex flex-wrap gap-2">
                            {brand.website && (
                                <ButtonLink href={brand.website} variant="secondary" size="sm" icon={<ExternalLink className="size-4" aria-hidden />}>
                                    Website
                                </ButtonLink>
                            )}
                            {brand.facebook && (
                                <ButtonLink href={brand.facebook} variant="secondary" size="sm" icon={<SocialIcon name="facebook" className="size-4" />}>
                                    Facebook
                                </ButtonLink>
                            )}
                            {brand.instagram && (
                                <ButtonLink href={brand.instagram} variant="secondary" size="sm" icon={<SocialIcon name="instagram" className="size-4" />}>
                                    Instagram
                                </ButtonLink>
                            )}
                        </div>
                    </Card>
                    {brand.type !== 'restaurant' && (
                        <ButtonLink href="/quote" full size="lg">
                            Request a quote
                        </ButtonLink>
                    )}
                </aside>
            </div>

            {products.length > 0 && (
                <section className="border-t border-line bg-white py-10 sm:py-14" aria-labelledby="brand-products">
                    <div className="container-page">
                        <h2 id="brand-products" className="mb-5 text-2xl font-extrabold">
                            {brand.name} products
                        </h2>
                        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {products.map((p) => (
                                <li key={p.id}>
                                    <ProductCard product={p} />
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {otherBrands.length > 0 && (
                <section className="container-page py-10 sm:py-14" aria-labelledby="other-brands">
                    <h2 id="other-brands" className="mb-5 text-2xl font-extrabold">
                        Other SANDARA Aung Co., Limited brands
                    </h2>
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {otherBrands.map((b) => (
                            <li key={b.id}>
                                <BrandCard brand={b} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
