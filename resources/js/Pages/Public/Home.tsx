import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import {
    Anchor,
    ArrowRight,
    ChevronDown,
    BadgeCheck,
    Boxes,
    ClipboardCheck,
    FileText,
    Globe,
    Handshake,
    Landmark,
    MapPin,
    MessageSquareText,
    Scale,
    Search,
    Ship,
    Timer,
} from 'lucide-react';
import { BrandCard, CategoryTile, PressCard, ProductCard } from '@/Components/public/Cards';
import { ContactActions } from '@/Components/public/ContactActions';
import { LocalTime } from '@/Components/public/LocalTime';
import { SectionHeading } from '@/Components/public/PageHeader';
import { ButtonLink } from '@/Components/ui/Button';
import { CategoryIcon } from '@/Components/ui/Media';
import { useSite } from '@/Hooks/useShared';
import { cn } from '@/Utils';
import type { BrandCardData, CategoryData, OfficeData, PressCardData, ProductCardData } from '@/Types';

interface Props {
    hero: { title: string; subtitle: string; image: string | null; customImage: boolean };
    stats: { value: string; label: string }[];
    categories: CategoryData[];
    featured: ProductCardData[];
    brands: BrandCardData[];
    offices: OfficeData[];
    certificates: { id: number; title: string; country: string | null; type: string }[];
    press: PressCardData[];
}

/** Short promises shown along the bottom of the hero. Draft copy: confirm each with Sandara before launch. */
const assurances = [
    { icon: Landmark, label: 'Registered in Hong Kong' },
    { icon: Boxes, label: 'Bulk and container loads' },
    { icon: FileText, label: 'Export documents prepared' },
    { icon: Timer, label: 'Quotes within 2 business days' },
];

/** The company's four stated focus areas. */
const focusAreas = [
    { icon: ClipboardCheck, title: 'Quality assurance', text: 'Grade, size and moisture agreed up front, and every lot checked before packing.' },
    { icon: Scale, title: 'Competitive sourcing', text: 'Reliable producers and suppliers compared to find the right quality at the right price.' },
    { icon: Ship, title: 'Efficient logistics', text: 'Packing, export documents and shipping coordinated through to your destination port.' },
    { icon: Handshake, title: 'Dependable trade', text: 'Written terms, realistic lead times and one accountable team from quotation to delivery.' },
];

const steps = [
    { title: 'Share your requirements', text: 'Product, grade, quantity, destination port and delivery window.' },
    { title: 'Receive a quotation', text: 'Price, packing, lead time and payment terms, confirmed in writing.' },
    { title: 'Confirm the order', text: 'Specifications and samples agreed, then the contract is signed.' },
    { title: 'Packing and shipment', text: 'Goods are checked, packed, documented and shipped to your port.' },
];

/** Facts about Hong Kong itself (not claims about the company). */
const hongKongFacts = [
    { icon: Anchor, title: 'A free port', text: 'Hong Kong charges no customs duty on imported food commodities.' },
    { icon: Ship, title: 'A major container hub', text: 'One of the busiest container ports in the world, on trade lanes across Asia and beyond.' },
    { icon: Globe, title: 'An international business centre', text: 'Common-law contracts, English-language business and a freely convertible currency.' },
];

const checklist = ['Product and grade', 'Quantity (MT or containers)', 'Incoterm (FOB, CFR, CIF…)', 'Destination port', 'Packing and labelling', 'Delivery window'];

/**
 * Heading size steps down as the admin-edited title gets longer, so the hero keeps to one
 * screen. Character count keeps server and browser output identical (no measuring).
 */
function heroTitleSize(title: string): string {
    const length = title.trim().length;
    if (length <= 45) return 'text-[2.35rem] leading-[1.04] sm:text-6xl lg:text-[4.75rem] lg:short:text-[3.9rem] max-lg:short:text-[2.1rem]';
    if (length <= 75) return 'text-[2rem] leading-[1.08] sm:text-5xl lg:text-[3.6rem] lg:short:text-[3.1rem] max-lg:short:text-[1.8rem]';
    if (length <= 110) return 'text-[1.7rem] leading-[1.12] sm:text-4xl lg:text-[3rem] lg:short:text-[2.6rem] max-lg:short:text-[1.55rem]';
    return 'text-[1.5rem] leading-[1.15] sm:text-3xl lg:text-[2.5rem] lg:short:text-[2.2rem] max-lg:short:text-[1.4rem]';
}

/** Subheading kept to three lines; "Read more" appears only when the text is actually cut off. */
function HeroSubtitle({ text }: { text: string }) {
    const ref = useRef<HTMLParagraphElement>(null);
    const [expanded, setExpanded] = useState(false);
    const [clipped, setClipped] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || expanded) return;
        const check = () => setClipped(el.scrollHeight > el.clientHeight + 1);
        check();
        const observer = new ResizeObserver(check);
        observer.observe(el);
        return () => observer.disconnect();
    }, [text, expanded]);

    return (
        <div className="mt-4 max-w-2xl lg:mt-6 lg:short:mt-4">
            <p
                ref={ref}
                id="hero-subtitle"
                className={cn('text-base leading-relaxed text-forest-100 sm:text-xl lg:short:text-lg', !expanded && 'line-clamp-3 max-lg:short:line-clamp-2')}
            >
                {text}
            </p>
            {(clipped || expanded) && (
                <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    aria-expanded={expanded}
                    aria-controls="hero-subtitle"
                    className="-my-1.5 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-gold-300 hover:text-gold-100 sm:text-base"
                >
                    {expanded ? 'Show less' : 'Read more'}
                    <ChevronDown className={cn('size-4 transition-transform', expanded && 'rotate-180')} aria-hidden />
                </button>
            )}
        </div>
    );
}

export default function Home({ hero, stats, categories, featured, brands, offices, certificates, press }: Props) {
    const [lead, ...rest] = categories;
    const site = useSite();

    return (
        <>
            {/* Hero: fills the screen (between the app bars on phones) */}
            <section
                className="relative isolate flex min-h-[calc(100svh-8rem)] flex-col overflow-hidden bg-forest-950 text-white lg:min-h-[calc(100svh-4.5rem)]"
                aria-labelledby="hero-title"
            >
                {/* Phones and tablets: the photo as a wide banner, barely cropped, under an app-style panel.
                    Desktops: the photo fills the whole hero behind the text. */}
                {hero.image && (
                    <div className="relative h-[30svh] min-h-48 shrink-0 overflow-hidden max-lg:short:h-[24svh] max-lg:short:min-h-36 lg:absolute lg:inset-0 lg:-z-10 lg:h-auto lg:min-h-0">
                        <img src={hero.image} alt="" className="size-full object-cover object-[center_70%] motion-safe:animate-hero-zoom lg:object-center" fetchPriority="high" decoding="async" />
                        <div className="absolute inset-0 bg-forest-950/10 lg:bg-forest-950/55" aria-hidden />
                        <p className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-forest-950/80 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-gold-300 ring-1 ring-white/15 lg:hidden">
                            <span className="size-1.5 rounded-full bg-gold-400" aria-hidden /> Hong Kong · International trade
                        </p>
                    </div>
                )}

                <div
                    className={cn(
                        'container-page relative flex flex-1 flex-col pb-8 lg:justify-center lg:py-16 lg:short:py-9',
                        hero.image ? 'max-lg:-mt-7 max-lg:rounded-t-[1.75rem] max-lg:bg-forest-950 max-lg:pt-7' : 'justify-end pt-10',
                    )}
                >
                    {!hero.image && (
                        <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-gold-300 ring-1 ring-white/15 lg:hidden">
                            <span className="size-1.5 rounded-full bg-gold-400" aria-hidden /> Hong Kong · International trade
                        </p>
                    )}
                    <p className="eyebrow eyebrow-dark mb-6 hidden lg:inline-flex lg:short:mb-4">Hong Kong · Sourcing · Grading · Global shipment</p>
                    <h1 id="hero-title" className={cn('max-w-4xl font-extrabold tracking-tight text-balance text-white', heroTitleSize(hero.title))}>
                        {hero.title}
                    </h1>
                    <span className="mt-6 hidden h-1 w-20 rounded-full bg-gold-400 lg:block lg:short:mt-4" aria-hidden />
                    {hero.subtitle && <HeroSubtitle text={hero.subtitle} />}

                    {/* App-style search, phones and tablets */}
                    <Link
                        href="/search"
                        className="mt-5 flex h-14 items-center gap-3 rounded-2xl bg-white px-4 text-muted shadow-raised max-lg:short:mt-4 max-lg:short:h-12 lg:hidden"
                        aria-label="Search products"
                    >
                        <Search className="size-5 text-forest-700" aria-hidden />
                        <span className="flex-1 truncate">Search rice, spices, cashews…</span>
                        <span className="rounded-lg bg-forest-900 px-2.5 py-1 text-xs font-bold text-gold-300">Search</span>
                    </Link>

                    <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:gap-3 lg:mt-9 lg:short:mt-6">
                        <ButtonLink href="/quote" variant="gold" size="lg" iconRight={<ArrowRight className="hidden size-5 sm:block" aria-hidden />}>
                            <span className="sm:hidden">Bulk quote</span>
                            <span className="hidden sm:inline">Request a bulk quote</span>
                        </ButtonLink>
                        <ButtonLink href="/products" variant="light" size="lg">
                            <span className="sm:hidden">Products</span>
                            <span className="hidden sm:inline">Browse products</span>
                        </ButtonLink>
                    </div>
                </div>

                <div className="border-t border-white/10 bg-forest-950/80">
                    <ul className="container-page no-scrollbar flex gap-2 overflow-x-auto py-3 lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:py-6">
                        {assurances.map(({ icon: Icon, label }) => (
                            <li
                                key={label}
                                className="flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-semibold text-white ring-1 ring-white/10 lg:rounded-none lg:bg-transparent lg:p-0 lg:text-base lg:ring-0"
                            >
                                <Icon className="size-[1.1rem] shrink-0 text-gold-400 lg:size-5" aria-hidden />
                                {label}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Quick category access: app-style bubbles on phones */}
            {categories.length > 0 && (
                <nav aria-label="Browse by category" className="relative z-10 -mt-px bg-white pb-2 pt-5 lg:hidden">
                    <p className="container-page mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted">Browse by category</p>
                    <ul className="container-page no-scrollbar flex gap-4 overflow-x-auto pb-3">
                        {categories.map((c) => (
                            <li key={c.id} className="w-[4.75rem] shrink-0">
                                <Link href={`/products/category/${c.slug}`} className="group flex flex-col items-center gap-2 text-center">
                                    <span className="relative block size-[4.5rem] overflow-hidden rounded-full bg-forest-900 ring-2 ring-gold-400 ring-offset-2">
                                        {c.image ? (
                                            <img src={c.image} alt="" loading="lazy" className="size-full object-cover" />
                                        ) : (
                                            <span className="flex size-full items-center justify-center text-gold-400">
                                                <CategoryIcon icon={c.icon} className="size-7" />
                                            </span>
                                        )}
                                    </span>
                                    <span className="line-clamp-2 text-xs font-semibold leading-tight text-forest-950">{c.name}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}

            {/* Key figures */}
            {stats.length >= 2 && (
                <section aria-label="Key figures" className="border-b border-line bg-white">
                    <dl className="container-page grid grid-cols-2 py-6 sm:flex sm:justify-center sm:divide-x sm:divide-line sm:py-10">
                        {stats.slice(0, 4).map((s) => (
                            <div key={s.label} className="flex flex-col-reverse px-2 py-3 text-center sm:w-64 sm:px-6">
                                <dt className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">{s.label}</dt>
                                <dd className="font-heading text-4xl font-extrabold text-forest-900 sm:text-5xl">{s.value}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
            )}

            {/* Categories */}
            {lead && (
                <section className="container-page py-14 sm:py-20" aria-labelledby="categories-title">
                    <SectionHeading
                        id="categories-title"
                        eyebrow="What we supply"
                        title="Product categories"
                        intro="Agricultural commodities and food products, sourced for importers, wholesalers, distributors and food manufacturers."
                        action={
                            <Link href="/products" className="hidden min-h-11 items-center gap-1 font-semibold text-forest-700 hover:underline sm:inline-flex">
                                All products <ArrowRight className="size-4" aria-hidden />
                            </Link>
                        }
                    />
                    {/* Five categories: a bento with the lead tile spanning two rows. Other counts: an even grid.
                        On phones the lead tile spans the full width only when that leaves the rest in pairs. */}
                    <div className={cn('grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3', rest.length === 4 && 'lg:grid-rows-2')}>
                        <CategoryTile
                            category={lead}
                            large={rest.length === 4}
                            className={cn(rest.length % 2 === 0 && 'col-span-2', 'lg:col-span-1', rest.length === 4 && 'lg:row-span-2')}
                        />
                        {rest.map((c) => (
                            <CategoryTile key={c.id} category={c} />
                        ))}
                    </div>
                    <Link href="/products" className="mt-5 inline-flex min-h-11 items-center gap-1 font-semibold text-forest-700 hover:underline sm:hidden">
                        All products <ArrowRight className="size-4" aria-hidden />
                    </Link>
                </section>
            )}

            {/* Built for volume buyers */}
            <section className="bg-dots bg-forest-950 py-14 text-white sm:py-20" aria-labelledby="volume-title">
                <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                    <div className="relative">
                        <img src="/images/stock/bulk-sacks.jpg" alt="Stacked sacks of grain ready for dispatch" loading="lazy" className="aspect-[4/3] w-full rounded-[var(--radius-card)] object-cover" />
                        <div className="absolute -bottom-5 right-4 rounded-[var(--radius-card)] bg-gold-400 px-5 py-4 text-forest-950 shadow-raised sm:right-6">
                            <p className="font-heading text-lg font-extrabold leading-tight">Trial lots to</p>
                            <p className="font-heading text-lg font-extrabold leading-tight">full containers</p>
                        </div>
                    </div>
                    <div className="pt-4 lg:pt-0">
                        <SectionHeading
                            id="volume-title"
                            light
                            eyebrow="Our focus"
                            title="Dependable international trade"
                            intro="We connect reliable producers and suppliers with importers, wholesalers, distributors and food manufacturers around the world."
                            className="sm:mb-8"
                        />
                        <ul className="grid gap-5 sm:grid-cols-2">
                            {focusAreas.map(({ icon: Icon, title, text }) => (
                                <li key={title} className="flex gap-4">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-gold-400 ring-1 ring-white/15">
                                        <Icon className="size-6" aria-hidden />
                                    </span>
                                    <span>
                                        <span className="block font-heading text-lg font-bold text-white">{title}</span>
                                        <span className="mt-1 block text-sm leading-relaxed text-forest-100">{text}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* Featured products */}
            {featured.length > 0 && (
                <section className="py-14 sm:py-20" aria-labelledby="featured-title">
                    <div className="container-page">
                        <SectionHeading
                            id="featured-title"
                            eyebrow="In demand"
                            title="Popular products"
                            action={
                                <Link href="/products" className="inline-flex min-h-11 items-center gap-1 font-semibold text-forest-700 hover:underline">
                                    View all <ArrowRight className="size-4" aria-hidden />
                                </Link>
                            }
                        />
                    </div>
                    <ul className="container-page no-scrollbar -mb-2 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible lg:grid-cols-4">
                        {featured.map((p) => (
                            <li key={p.id} className="w-[46%] shrink-0 snap-start sm:w-auto">
                                <ProductCard product={p} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Based in Hong Kong */}
            <section className="py-14 sm:py-20" aria-labelledby="hk-title">
                <div className="container-page grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                    <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-forest-950 shadow-raised">
                        <img src="/images/stock/hong-kong-skyline.jpg" alt="Central and Sheung Wan, Hong Kong, at night" loading="lazy" decoding="async" className="aspect-[4/3] size-full object-cover" />
                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-forest-950/75 px-4 py-3 text-white sm:px-5">
                            <p className="text-sm font-semibold">
                                Hong Kong
                                <span className="block text-xs font-normal text-white/70">22.29° N, 114.15° E</span>
                            </p>
                            <p className="text-right text-sm font-semibold">
                                <LocalTime withDay />
                                <span className="block text-xs font-normal text-white/70">{site.location.utcOffset}</span>
                            </p>
                        </div>
                    </div>
                    <div>
                        <SectionHeading
                            id="hk-title"
                            eyebrow="Based in Hong Kong"
                            title="Trading from Asia's gateway port"
                            intro={`${site.name} is registered and based in ${site.location.locality}, Hong Kong's traditional trading district. From here we source and ship for importers, distributors and food manufacturers around the world.`}
                            className="sm:mb-8"
                        />
                        <ul className="space-y-4">
                            {hongKongFacts.map(({ icon: Icon, title, text }) => (
                                <li key={title} className="flex gap-4">
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-forest-900 text-gold-400">
                                        <Icon className="size-5" aria-hidden />
                                    </span>
                                    <span>
                                        <span className="block font-bold text-forest-950">{title}</span>
                                        <span className="block text-sm leading-relaxed text-muted">{text}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                        {site.address && (
                            <div className="mt-8 flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                                <p className="flex gap-3 text-sm">
                                    <MapPin className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden />
                                    <span>
                                        <span className="block font-bold text-forest-950">Registered office</span>
                                        <span className="block whitespace-pre-line leading-relaxed text-muted">{site.address}</span>
                                    </span>
                                </p>
                                {site.location.mapUrl && (
                                    <ButtonLink href={site.location.mapUrl} variant="secondary" className="shrink-0">
                                        View on map
                                    </ButtonLink>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* How a bulk order works */}
            <section className="border-y border-line bg-white py-14 sm:py-20" aria-labelledby="steps-title">
                <div className="container-page">
                    <SectionHeading id="steps-title" eyebrow="How it works" title="From enquiry to your port" intro="No online checkout. Every order is agreed directly with our trade team." />
                    <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
                        {steps.map(({ title, text }, i) => (
                            <li key={title} className="relative lg:pr-8">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-forest-900 font-heading text-lg font-extrabold text-gold-400">
                                        {String(i + 1).padStart(2, '0')}
                                    </span>
                                    {i < steps.length - 1 && <span className="hidden h-px flex-1 bg-line lg:block" aria-hidden />}
                                </div>
                                <h3 className="mt-4 text-lg font-bold">
                                    <span className="sr-only">Step {i + 1}: </span>
                                    {title}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* Quote checklist */}
            <section className="relative isolate overflow-hidden bg-forest-950 py-14 sm:py-20" aria-labelledby="checklist-title">
                <img src="/images/stock/container-yard.jpg" alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover" />
                <div className="absolute inset-0 -z-10 bg-forest-950/80" aria-hidden />
                <div className="container-page grid items-center gap-8 lg:grid-cols-[1fr_28rem] lg:gap-16">
                    <div className="text-white">
                        <p className="eyebrow eyebrow-dark mb-3">Get an accurate price, fast</p>
                        <h2 id="checklist-title" className="text-[1.7rem] font-extrabold leading-tight text-white sm:text-[2.35rem]">
                            Planning a large or recurring order?
                        </h2>
                        <p className="mt-3 max-w-xl text-forest-100 sm:text-lg">
                            Send the details below and our trade team will come back with a written quotation. Products not listed here can often be sourced on request.
                        </p>
                        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                            <ButtonLink href="/quote" variant="gold" size="lg" icon={<MessageSquareText className="size-5" aria-hidden />}>
                                Start a quotation
                            </ButtonLink>
                            <ButtonLink href="/contact?type=callback" variant="light" size="lg">
                                Request a callback
                            </ButtonLink>
                        </div>
                    </div>
                    <div className="rounded-[var(--radius-card)] bg-white p-6 shadow-raised sm:p-7">
                        <h3 className="flex items-center gap-2 text-lg font-bold">
                            <Ship className="size-5 text-gold-700" aria-hidden /> What to include in your request
                        </h3>
                        <ul className="mt-4 divide-y divide-line">
                            {checklist.map((item) => (
                                <li key={item} className="flex items-center gap-3 py-2.5 text-ink">
                                    <BadgeCheck className="size-5 shrink-0 text-forest-600" aria-hidden />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* Brands */}
            {brands.length > 0 && (
                <section className="container-page py-14 sm:py-20" aria-labelledby="brands-title">
                    <SectionHeading id="brands-title" eyebrow="Our brands" title="Brands we supply" />
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {brands.map((b) => (
                            <BrandCard key={b.id} brand={b} />
                        ))}
                    </div>
                </section>
            )}

            {/* Offices + certificates (each shown only once added in the admin) */}
            {(offices.length > 0 || certificates.length > 0) && (
                <section className="bg-forest-900 py-14 text-white sm:py-20" aria-label="Offices and certificates">
                    <div className={cn('container-page grid gap-10', offices.length > 0 && certificates.length > 0 && 'lg:grid-cols-2')}>
                        {offices.length > 0 && (
                            <div>
                                <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Our offices</h2>
                                <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {offices.map((o) => (
                                        <li key={o.id} className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                                            <span className="block text-xs font-bold tracking-wider text-gold-300">{o.country_code}</span>
                                            <span className="block font-semibold">{o.country}</span>
                                            <span className="block text-sm text-forest-200">{o.city}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link href="/global-presence" className="mt-5 inline-flex min-h-11 items-center gap-1 font-semibold text-gold-300 hover:underline">
                                    Global presence <ArrowRight className="size-4" aria-hidden />
                                </Link>
                            </div>
                        )}
                        {certificates.length > 0 && (
                            <div>
                                <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Certificates and registrations</h2>
                                <ul className="mt-6 space-y-2">
                                    {certificates.map((c) => (
                                        <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                                            <BadgeCheck className="size-6 shrink-0 text-gold-300" aria-hidden />
                                            <span>
                                                <span className="block font-semibold">{c.title}</span>
                                                {c.country && <span className="block text-sm text-forest-200">{c.country}</span>}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                <Link href="/certificates" className="mt-5 inline-flex min-h-11 items-center gap-1 font-semibold text-gold-300 hover:underline">
                                    All certificates <ArrowRight className="size-4" aria-hidden />
                                </Link>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* News */}
            {press.length > 0 && (
                <section className="container-page py-14 sm:py-20" aria-labelledby="press-title">
                    <SectionHeading
                        id="press-title"
                        eyebrow="News"
                        title="Latest from SANDARA Aung Co., Limited"
                        action={
                            <Link href="/press-releases" className="inline-flex min-h-11 items-center gap-1 font-semibold text-forest-700 hover:underline">
                                All press releases <ArrowRight className="size-4" aria-hidden />
                            </Link>
                        }
                    />
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {press.map((p) => (
                            <PressCard key={p.id} release={p} />
                        ))}
                    </div>
                </section>
            )}

            {/* Closing call to action */}
            <section className="container-page py-14 sm:py-20" aria-labelledby="cta-title">
                <div className="grid gap-6 rounded-[var(--radius-card)] bg-gold-400 p-7 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:p-12">
                    <div>
                        <h2 id="cta-title" className="text-[1.7rem] font-extrabold leading-tight text-forest-950 sm:text-4xl">
                            Let’s talk about your next shipment
                        </h2>
                        <p className="mt-2 text-forest-900 sm:text-lg">Tell us what you need and where it’s going. We reply to every request.</p>
                    </div>
                    <div className="space-y-2">
                        <ButtonLink href="/quote" variant="primary" size="lg" full>
                            Request a quote
                        </ButtonLink>
                        <ContactActions stacked={false} className="sm:grid-cols-2" />
                    </div>
                </div>
            </section>
        </>
    );
}
