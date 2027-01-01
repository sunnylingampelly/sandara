export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: string;
    roleLabel: string;
    abilities: string[];
}

export interface NavLink {
    name: string;
    slug: string;
    icon?: string | null;
}

export interface Site {
    name: string;
    legalName: string;
    tagline: string;
    phone: string | null;
    contactPerson: string | null;
    email: string | null;
    whatsapp: string | null;
    hours: string | null;
    address: string | null;
    location: {
        timezone: string;
        timezoneLabel: string;
        utcOffset: string;
        locality: string;
        region: string;
        mapUrl: string | null;
    };
    social: Partial<Record<'facebook' | 'instagram' | 'linkedin' | 'x' | 'youtube', string>>;
    logo: string;
    nav: { brands: NavLink[]; categories: NavLink[]; hidden: string[] };
    year: number;
}

export interface EnquiryFlash {
    reference: string | null;
    type: string;
    label?: string;
}

export interface SharedProps {
    appName: string;
    auth: { user: AuthUser | null };
    flash: { success?: string | null; error?: string | null; enquiry?: EnquiryFlash | null };
    site: Site | null;
    errors: Record<string, string>;
    [key: string]: unknown;
}

export interface Seo {
    title: string;
    description: string;
    canonical: string;
    image: string | null;
    type: string;
    noindex: boolean;
    jsonLd: Record<string, unknown>[];
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    next_page_url: string | null;
    prev_page_url: string | null;
}

export interface Ref {
    name: string;
    slug: string;
}

export interface ProductCardData {
    id: number;
    name: string;
    slug: string;
    summary: string | null;
    origin: string | null;
    image: string | null;
    category: (Ref & { icon?: string | null }) | null;
    brand: Ref | null;
}

export interface ProductDetail extends ProductCardData {
    description: string | null;
    packaging: string | null;
    grades: string | null;
    minOrder: string | null;
    supplyCapacity: string | null;
    hsCode: string | null;
    specifications: { label: string; value: string }[];
    images: { id: number; url: string; alt: string }[];
}

export interface CategoryData {
    id: number;
    name: string;
    slug: string;
    summary: string | null;
    icon: string | null;
    image: string | null;
    count: number | null;
}

export interface BrandCardData {
    id: number;
    name: string;
    slug: string;
    type: string;
    typeLabel: string;
    tagline: string | null;
    summary: string | null;
    foundedYear: number | null;
    logo: string | null;
    cover: string | null;
    count: number | null;
}

export interface OfficeData {
    id: number;
    name: string;
    country: string;
    country_code: string;
    city: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    map_url: string | null;
    entity_type: string | null;
    description: string | null;
    is_headquarters: boolean;
}

export interface PressCardData {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    cover: string | null;
    publishedAt: string | null;
}

export interface PageContent {
    title: string;
    summary: string | null;
    body: string | null;
    updatedAt: string | null;
    attachments: { label: string; url: string }[];
}

export interface Option {
    value: string | number;
    label: string;
}
