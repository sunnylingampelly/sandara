import { BrandCard } from '@/Components/public/Cards';
import { PageHeader } from '@/Components/public/PageHeader';
import { Tags } from 'lucide-react';
import { EmptyState } from '@/Components/ui/Misc';
import type { BrandCardData } from '@/Types';

export default function BrandsIndex({ brands }: { brands: BrandCardData[] }) {
    return (
        <>
            <PageHeader
                title="Our brands"
                intro="The brands SANDARA Aung Co., Limited supplies to wholesale, retail and food-service buyers."
                back="/"
                crumbs={[{ label: 'Home', href: '/' }, { label: 'Brands' }]}
            />
            <div className="container-page py-8 sm:py-12">
                {brands.length === 0 ? (
                    <EmptyState icon={<Tags />} title="Brand details coming soon" />
                ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {brands.map((b) => (
                            <li key={b.id}>
                                <BrandCard brand={b} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}
