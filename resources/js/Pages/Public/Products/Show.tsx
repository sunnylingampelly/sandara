import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Expand, MessageSquareText, Phone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ProductCard } from '@/Components/public/Cards';
import { ContactActions } from '@/Components/public/ContactActions';
import { EnquiryForm, EnquirySheet } from '@/Components/public/EnquiryForm';
import { Button, ButtonLink } from '@/Components/ui/Button';
import { Lightbox } from '@/Components/ui/Lightbox';
import { Media } from '@/Components/ui/Media';
import { Badge, Breadcrumbs, Card, Prose } from '@/Components/ui/Misc';
import { useSite } from '@/Hooks/useShared';
import type { ProductCardData, ProductDetail } from '@/Types';
import { cn, telHref } from '@/Utils';

interface Props {
    product: ProductDetail;
    related: ProductCardData[];
}


export default function ProductShow({ product, related }: Props) {
    const site = useSite();
    const [active, setActive] = useState(0);
    const [viewer, setViewer] = useState<number | null>(null);
    const track = useRef<HTMLDivElement>(null);
    const [formInView, setFormInView] = useState(false);
    const images = product.images;

    // The sticky "Enquire now" bar is pointless (and covers fields) once the form is on screen.
    useEffect(() => {
        const form = document.getElementById('enquire');
        if (!form || !('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(([entry]) => setFormInView(entry.isIntersecting), { rootMargin: '0px 0px -30% 0px' });
        observer.observe(form);
        return () => observer.disconnect();
    }, [product.id]);
    const icon = product.category?.icon ?? null;

    const facts = [
        ['Category', product.category?.name],
        ['Brand', product.brand?.name],
        ['Origin', product.origin],
        ['Grades', product.grades],
        ['Packaging', product.packaging],
        ['Minimum order', product.minOrder],
        ['Supply capacity', product.supplyCapacity],
        ['HS code', product.hsCode],
        ...product.specifications.map((s) => [s.label, s.value]),
    ].filter(([, v]) => v) as [string, string][];

    const onScroll = () => {
        const el = track.current;
        if (el) setActive(Math.round(el.scrollLeft / el.clientWidth));
    };

    const [sheetOpen, setSheetOpen] = useState(false);
    const enquireProduct = { id: product.id, name: product.name };

    // Phones and tablets get the form in a sheet; desktops scroll to it on the page.
    const startEnquiry = () => {
        if (window.matchMedia('(max-width: 1023px)').matches) return setSheetOpen(true);
        const form = document.getElementById('enquire');
        form?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => form?.querySelector<HTMLInputElement>('input:not([type=hidden])')?.focus({ preventScroll: true }), 400);
    };

    return (
        <>
            <div className="container-page pt-3 sm:pt-6">
                <Breadcrumbs
                    items={[
                        { label: 'Home', href: '/' },
                        { label: 'Products', href: '/products' },
                        ...(product.category ? [{ label: product.category.name, href: `/products/category/${product.category.slug}` }] : []),
                        { label: product.name },
                    ]}
                />
                <Link
                    href={product.category ? `/products/category/${product.category.slug}` : '/products'}
                    className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-semibold text-forest-800 md:hidden"
                >
                    <ArrowLeft className="size-5" aria-hidden /> {product.category?.name ?? 'Products'}
                </Link>
            </div>

            <div className="container-page grid gap-6 pb-10 pt-2 sm:pt-4 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
                {/* Gallery */}
                <div className="lg:sticky lg:top-24 lg:self-start">
                    {images.length > 0 ? (
                        <>
                            <div
                                ref={track}
                                onScroll={onScroll}
                                className="no-scrollbar -mx-4 flex snap-x snap-mandatory overflow-x-auto sm:mx-0 sm:rounded-[var(--radius-card)]"
                                aria-roledescription="carousel"
                                aria-label={`${product.name} photos`}
                            >
                                {images.map((img, i) => (
                                    <button
                                        key={img.id}
                                        type="button"
                                        onClick={() => setViewer(i)}
                                        className="relative w-full shrink-0 snap-center"
                                        aria-label={`Open photo ${i + 1} of ${images.length} full screen`}
                                    >
                                        <Media src={img.url} alt={img.alt} className="aspect-[4/3] sm:rounded-[var(--radius-card)]" eager={i === 0} />
                                        <span className="absolute bottom-3 right-3 inline-flex size-10 items-center justify-center rounded-full bg-black/50 text-white">
                                            <Expand className="size-5" aria-hidden />
                                        </span>
                                    </button>
                                ))}
                            </div>
                            {images.length > 1 && (
                                <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
                                    {images.map((img, i) => (
                                        <button
                                            key={img.id}
                                            type="button"
                                            onClick={() => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' })}
                                            className={cn('size-16 shrink-0 overflow-hidden rounded-xl ring-2 transition', i === active ? 'ring-forest-900' : 'ring-transparent opacity-70')}
                                            aria-label={`Show photo ${i + 1}`}
                                            aria-current={i === active}
                                        >
                                            <img src={img.url} alt="" className="size-full object-cover" loading="lazy" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <Media src={null} alt={`${product.name}: photo coming soon`} icon={icon} label="Product photo coming soon" className="-mx-4 aspect-[4/3] sm:mx-0 sm:rounded-[var(--radius-card)]" />
                    )}
                </div>

                {/* Details */}
                <div>
                    {product.category && (
                        <Link href={`/products/category/${product.category.slug}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-forest-600 hover:underline">
                            {product.category.name}
                        </Link>
                    )}
                    <h1 className="mt-1 text-[1.75rem] font-extrabold leading-tight sm:text-4xl">{product.name}</h1>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                        {product.origin && <Badge>Origin: {product.origin}</Badge>}
                        {product.brand && (
                            <Link href={`/brands/${product.brand.slug}`} className="inline-flex min-h-11 items-center">
                                <Badge tone="gold">{product.brand.name}</Badge>
                            </Link>
                        )}
                    </div>
                    <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
                        {product.summary ?? `SANDARA Aung Co., Limited supplies ${product.name.toLowerCase()} to importers, wholesalers and distributors. Send an enquiry for current grades, packaging options, pricing and availability.`}
                    </p>

                    <div className="mt-6 hidden gap-3 sm:flex">
                        <Button size="lg" onClick={startEnquiry} icon={<MessageSquareText className="size-5" aria-hidden />}>
                            Enquire about this product
                        </Button>
                        <ButtonLink href={`/quote?product=${product.slug}`} variant="secondary" size="lg">
                            Request a quote
                        </ButtonLink>
                    </div>

                    {facts.length > 0 && (
                        <Card className="mt-6 overflow-hidden">
                            <h2 className="border-b border-line px-5 py-3 text-base font-bold">Product details</h2>
                            <dl className="divide-y divide-line">
                                {facts.map(([label, value]) => (
                                    <div key={label} className="grid grid-cols-[8.5rem_1fr] gap-3 px-5 py-3 text-sm sm:grid-cols-[11rem_1fr]">
                                        <dt className="text-muted">{label}</dt>
                                        <dd className="font-medium text-ink">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </Card>
                    )}

                    {product.description && <Prose html={product.description} className="mt-6" />}

                    <section id="enquire" aria-labelledby="enquire-title" className="mt-8 scroll-mt-24">
                        <Card className="p-5 sm:p-6">
                            <h2 id="enquire-title" className="text-xl font-bold">
                                Send an enquiry
                            </h2>
                            <p className="mt-1 text-sm text-muted">Prices depend on grade, quantity and destination, so we quote every order individually.</p>
                            <div className="hidden lg:block">
                                <EnquiryForm type="product" product={enquireProduct} className="mt-5" idPrefix="product" />
                            </div>
                            <Button full size="lg" className="mt-4 lg:hidden" onClick={() => setSheetOpen(true)} icon={<MessageSquareText className="size-5" aria-hidden />}>
                                Send an enquiry
                            </Button>
                        </Card>
                        <div className="mt-4">
                            <p className="mb-2 text-sm font-semibold text-muted">Prefer to talk?</p>
                            <ContactActions message={`Hello SANDARA Aung Co., Limited, I am interested in ${product.name}.`} />
                        </div>
                    </section>
                </div>
            </div>

            {related.length > 0 && (
                <section className="border-t border-line bg-white py-10 sm:py-14" aria-labelledby="related-title">
                    <div className="container-page">
                        <div className="mb-5 flex items-end justify-between gap-3">
                            <h2 id="related-title" className="text-2xl font-extrabold">
                                More in {product.category?.name}
                            </h2>
                            {product.category && (
                                <Link href={`/products/category/${product.category.slug}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-forest-700 hover:underline">
                                    View all <ArrowRight className="size-4" aria-hidden />
                                </Link>
                            )}
                        </div>
                        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
                            {related.slice(0, 8).map((p) => (
                                <li key={p.id}>
                                    <ProductCard product={p} />
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {/* Sticky mobile enquiry bar, above the bottom tab bar */}
            <div
                className={cn(
                    'fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-line bg-white/95 px-4 py-2.5 backdrop-blur transition-all duration-200 typing:hidden lg:hidden',
                    formInView && 'pointer-events-none translate-y-4 opacity-0',
                )}
                inert={formInView}
            >
                <div className="flex gap-2">
                    {site.phone && (
                        <ButtonLink href={telHref(site.phone)} variant="secondary" className="w-14 shrink-0 px-0" aria-label="Call SANDARA Aung Co., Limited">
                            <Phone className="size-5" aria-hidden />
                        </ButtonLink>
                    )}
                    <Button full onClick={() => setSheetOpen(true)} icon={<MessageSquareText className="size-5" aria-hidden />}>
                        Enquire now
                    </Button>
                </div>
            </div>
            <div className="h-16 lg:hidden" aria-hidden />

            <EnquirySheet type="product" product={enquireProduct} idPrefix="product-sheet" open={sheetOpen} onClose={() => setSheetOpen(false)} />
            <Lightbox images={images.map((i) => ({ url: i.url, alt: i.alt }))} index={viewer} onClose={() => setViewer(null)} onIndexChange={setViewer} />
        </>
    );
}
