import { CircleCheck } from 'lucide-react';
import { ContactActions } from '@/Components/public/ContactActions';
import { EnquiryForm } from '@/Components/public/EnquiryForm';
import { PageHeader } from '@/Components/public/PageHeader';
import { Media } from '@/Components/ui/Media';
import { Card } from '@/Components/ui/Misc';
import type { ProductCardData } from '@/Types';

const points = ['Reply within one to two business days', 'Prices for your quantity and destination', 'Samples and specifications on request', 'No obligation, no online payment'];

export default function Quote({ product }: { product: ProductCardData | null }) {
    return (
        <>
            <PageHeader
                title="Request a quote"
                intro="Tell us what you need and where it should be delivered. Our sales team will reply with pricing, packaging options and lead times."
                back={product ? `/products/${product.slug}` : '/'}
                crumbs={[{ label: 'Home', href: '/' }, { label: 'Request a quote' }]}
            />
            <div className="container-page grid gap-8 py-8 sm:py-12 lg:grid-cols-[1.4fr_1fr]">
                <Card className="p-5 sm:p-6">
                    {product && (
                        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-line p-3">
                            <Media src={product.image} alt="" className="size-16 shrink-0 rounded-xl" />
                            <div>
                                <p className="text-xs font-semibold text-forest-600">{product.category?.name}</p>
                                <p className="font-bold">{product.name}</p>
                            </div>
                        </div>
                    )}
                    <EnquiryForm type="quote" product={product ? { id: product.id, name: product.name } : null} idPrefix="quote" />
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
                    <Card className="p-5">
                        <h2 className="mb-3 text-base font-bold">Prefer to talk?</h2>
                        <ContactActions stacked message={product ? `Hello Sandara, I would like a quote for ${product.name}.` : undefined} />
                    </Card>
                </aside>
            </div>
        </>
    );
}
