import { BrandMark } from '@/Components/public/Logo';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Award,
    BadgeCheck,
    Building2,
    ExternalLink,
    FileText,
    Image,
    Inbox,
    LayoutDashboard,
    LogOut,
    Menu,
    Newspaper,
    Package,
    Settings,
    Shapes,
    Tags,
    UserRound,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { Flash } from '@/Components/ui/Flash';
import { Sheet } from '@/Components/ui/Sheet';
import { useShared } from '@/Hooks/useShared';
import { cn } from '@/Utils';

interface NavItem {
    label: string;
    href: string;
    icon: LucideIcon;
    ability?: string;
}

const groups: { label: string; items: NavItem[] }[] = [
    {
        label: 'Overview',
        items: [
            { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
            { label: 'Enquiries', href: '/admin/enquiries', icon: Inbox, ability: 'manage-enquiries' },
        ],
    },
    {
        label: 'Catalogue',
        items: [
            { label: 'Products', href: '/admin/products', icon: Package, ability: 'manage-content' },
            { label: 'Categories', href: '/admin/categories', icon: Shapes, ability: 'manage-content' },
            { label: 'Brands', href: '/admin/brands', icon: Tags, ability: 'manage-content' },
        ],
    },
    {
        label: 'Company',
        items: [
            { label: 'Pages', href: '/admin/pages', icon: FileText, ability: 'manage-content' },
            { label: 'Team', href: '/admin/team', icon: Users, ability: 'manage-content' },
            { label: 'Certificates', href: '/admin/certificates', icon: BadgeCheck, ability: 'manage-content' },
            { label: 'Achievements', href: '/admin/achievements', icon: Award, ability: 'manage-content' },
            { label: 'Offices', href: '/admin/offices', icon: Building2, ability: 'manage-content' },
            { label: 'Press releases', href: '/admin/press-releases', icon: Newspaper, ability: 'manage-content' },
            { label: 'Gallery', href: '/admin/gallery', icon: Image, ability: 'manage-content' },
        ],
    },
    {
        label: 'System',
        items: [
            { label: 'Settings', href: '/admin/settings', icon: Settings, ability: 'manage-settings' },
            { label: 'Admin users', href: '/admin/users', icon: UserRound, ability: 'manage-users' },
        ],
    },
];

function Nav({ url, abilities }: { url: string; abilities: string[] }) {
    const path = url.split('?')[0];
    return (
        <nav aria-label="Admin" className="space-y-6">
            {groups.map((group) => {
                const items = group.items.filter((i) => !i.ability || abilities.includes(i.ability));
                if (items.length === 0) return null;
                return (
                    <div key={group.label}>
                        <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-forest-300">{group.label}</p>
                        <ul className="space-y-0.5">
                            {items.map(({ label, href, icon: Icon }) => {
                                const active = href === '/admin' ? path === '/admin' : path === href || path.startsWith(`${href}/`);
                                return (
                                    <li key={href}>
                                        <Link
                                            href={href}
                                            aria-current={active ? 'page' : undefined}
                                            className={cn(
                                                'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors',
                                                active ? 'bg-white/10 text-white' : 'text-forest-100/80 hover:bg-white/5 hover:text-white',
                                            )}
                                        >
                                            <Icon className={cn('size-5', active ? 'text-gold-300' : 'text-forest-300')} aria-hidden />
                                            {label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                );
            })}
        </nav>
    );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
    const { url } = usePage();
    const { auth } = useShared();
    const [menuOpen, setMenuOpen] = useState(false);
    const user = auth.user;
    const abilities = user?.abilities ?? [];

    useEffect(() => router.on('navigate', () => setMenuOpen(false)), []);

    const sidebar = (
        <div className="flex h-full flex-col">
            <Link href="/admin" className="mb-6 flex items-center gap-2.5 px-3">
                <BrandMark />
                <span>
                    <span className="block font-heading text-base font-extrabold text-white">SANDARA</span>
                    <span className="block text-xs text-forest-300">Aung Co., Limited · Admin</span>
                </span>
            </Link>
            <div className="flex-1 overflow-y-auto pr-1">
                <Nav url={url} abilities={abilities} />
            </div>
            <div className="mt-4 space-y-1 border-t border-white/10 pt-4">
                <a href="/" target="_blank" rel="noopener" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-forest-100/80 hover:bg-white/5 hover:text-white">
                    <ExternalLink className="size-5 text-forest-300" aria-hidden /> View website
                </a>
                <Link href="/admin/profile" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm hover:bg-white/5">
                    <span className="flex size-8 items-center justify-center rounded-full bg-gold-400 text-xs font-bold text-forest-950">{user?.name.slice(0, 1)}</span>
                    <span className="min-w-0">
                        <span className="block truncate font-semibold text-white">{user?.name}</span>
                        <span className="block truncate text-xs text-forest-300">{user?.roleLabel}</span>
                    </span>
                </Link>
                <Link href="/admin/logout" method="post" as="button" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-forest-100/80 hover:bg-white/5 hover:text-white">
                    <LogOut className="size-5 text-forest-300" aria-hidden /> Sign out
                </Link>
            </div>
        </div>
    );

    return (
        <div className="min-h-dvh bg-cream lg:pl-72">
            <Head>
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <a href="#admin-main" className="sr-only z-50 rounded-lg bg-forest-900 font-semibold text-white focus:not-sr-only focus:px-4 focus:py-3 focus:fixed focus:left-4 focus:top-4">
                Skip to content
            </a>
            <aside className="fixed inset-y-0 left-0 hidden w-72 bg-forest-950 px-3 py-5 lg:block">{sidebar}</aside>

            <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white px-3 lg:hidden">
                <button type="button" onClick={() => setMenuOpen(true)} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-cream" aria-label="Open menu">
                    <Menu className="size-5" aria-hidden />
                </button>
                <span className="font-heading font-extrabold text-forest-900">SANDARA Aung Co., Limited admin</span>
                <span className="size-11" />
            </header>
            <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" placement="side">
                <div className="-mx-5 -my-4 min-h-full bg-forest-950 px-3 py-5">{sidebar}</div>
            </Sheet>

            <main id="admin-main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                {children}
            </main>
            <Flash />
        </div>
    );
}
