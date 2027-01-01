import { CircleCheck, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ContactActions } from '@/Components/public/ContactActions';
import { EnquiryForm, EnquirySheet, type ProductGroup } from '@/Components/public/EnquiryForm';
import { PageHeader } from '@/Components/public/PageHeader';
import { Button } from '@/Components/ui/Button';
import { Media } from '@/Components/ui/Media';
import { Card } from '@/Components/ui/Misc';
import { useSite } from '@/Hooks/useShared';
import type { ProductCardData } from '@/Types';

const points = ['Reply within one to two business days', 'Prices for your quantity and destination', 'Samples and specifications on request', 'No obligation, no online payment'];

export default function Quote({ product, productGroups }: { product: ProductCardData | null; productGroups: ProductGroup[] }) {
    const site = useSite();
    const [sheetOpen, setSheetOpen] = useState(false);

    // Arriving from a product's "Request quotation" button: go straight to the form on phones.
    useEffect(() => {
        if (product && window.matchMedia('(max-width: 1023px)').matches) setSheetOpen(true);
    }, [product]);
    const fixed = product ? { id: product.id, name: product.name } : null;
    const hasContact = Boolean(site.phone || site.email || site.whatsapp);

    const productCard = product && (
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
            <Media src={product.image} alt="" className="size-16 shrink-0 rounded-xl" />
            <div>
                <p className="text-xs font-semibold text-forest-600">{product.category?.name}</p>
                <p className="font-bold">{product.name}</p>
            </div>
        </div>
    );

    return (
        <>
            <PageHeader
                title="Request a quote"
                intro="Tell us what you need and where it should be delivered. Our sales team will reply with pricing, packaging options and lead times."
                back={product ? `/products/${product.slug}` : '/'}
                crumbs={[{ label: 'Home', href: '/' }, { label: 'Request a quote' }]}
            />
            <div className="container-page grid gap-6 py-6 sm:py-12 lg:grid-cols-[1.4fr_1fr] lg:gap-8">
                {/* Desktop: the form on the page */}
                <Card className="hidden p-6 lg:block">
                    {productCard && <div className="mb-6">{productCard}</div>}
                    <EnquiryForm type="quote" product={fixed} productGroups={productGroups} idPrefix="quote" />
                </Card>

                {/* Phones and tablets: one clear action that opens the form in a sheet */}
                <Card className="space-y-4 p-5 lg:hidden">
                    {productCard}
                    <div className="flex items-start gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                            <FileText className="size-5" aria-hidden />
                        </span>
                        <div>
                            <h2 className="text-base font-bold">Two quick steps</h2>
                            <p className="text-sm text-muted">What you need, then how to reach you. About a minute.</p>
                        </div>
                    </div>
                    <Button full size="lg" onClick={() => setSheetOpen(true)}>
                        Start quote request
                    </Button>
                </Card>

                <aside className="space-y-4">
                    <Card className="p-5">
                        <h2 className="text-base font-bold">What happens next</h2>
                        <ul className="mt-3 space-y-3">
                            {points.map((p) => (
                                <li key={p} className="flex gap-2 text-sm">
                                    <CircleCheck className="mt-0.5 size-5 shrink-0 text-forest-600" aria-hidden />
                                    {p}
                                </li>
                            ))}
                        </ul>
                    </Card>
                    {hasContact && (
                        <Card className="p-5">
                            <h2 className="mb-3 text-base font-bold">Prefer to talk?</h2>
                            <ContactActions stacked message={product ? `Hello SANDARA Aung Co., Limited, I would like a quote for ${product.name}.` : undefined} />
                        </Card>
                    )}
                </aside>
            </div>
            <EnquirySheet type="quote" product={fixed} productGroups={productGroups} idPrefix="quote" open={sheetOpen} onClose={() => setSheetOpen(false)} />
        </>
    );
}
