import { Head, Link } from '@inertiajs/react';
import { ArrowRight, CircleAlert, EyeOff, ImageOff, Inbox, MailOpen, Package, UserX } from 'lucide-react';
import type { ReactNode } from 'react';
import { AdminHeader, StatusBadge } from '@/Components/admin/ui';
import { ButtonLink } from '@/Components/ui/Button';
import { Card } from '@/Components/ui/Misc';
import { useShared } from '@/Hooks/useShared';
import { formatDate } from '@/Utils';

interface Props {
    enquiries: null | {
        new: number;
        open: number;
        thisMonth: number;
        unassigned: number;
        daily: { day: string; total: number }[];
        byType: { label: string; total: number }[];
        recent: { id: number; reference: string; name: string; company: string | null; product: string | null; type: string; status: string; statusLabel: string; createdAt: string }[];
    };
    content: null | {
        products: number;
        hidden: number;
        withoutPhotos: number;
        withoutDescription: number;
        topViewed: { id: number; name: string; view_count: number }[];
    };
}

function Stat({ label, value, icon, href, tone = 'default' }: { label: string; value: number; icon: ReactNode; href?: string; tone?: 'default' | 'alert' }) {
    const body = (
        <Card className="flex h-full items-center gap-4 p-4 transition-shadow hover:shadow-raised">
            <span className={`flex size-12 items-center justify-center rounded-2xl ${tone === 'alert' && value > 0 ? 'bg-gold-50 text-gold-700' : 'bg-forest-50 text-forest-700'}`}>{icon}</span>
            <span>
                <span className="block font-heading text-3xl font-extrabold text-forest-950">{value}</span>
                <span className="block text-sm text-muted">{label}</span>
            </span>
        </Card>
    );
    return href ? <Link href={href}>{body}</Link> : body;
}

export default function Dashboard({ enquiries, content }: Props) {
    const { auth } = useShared();
    const max = Math.max(1, ...(enquiries?.daily.map((d) => d.total) ?? [1]));

    return (
        <>
            <Head title="Dashboard | SANDARA Aung Co., Limited admin" />
            <AdminHeader title={`Welcome, ${auth.user?.name.split(' ')[0]}`} description="Here is what needs your attention today." />

            {enquiries && (
                <>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <Stat label="New enquiries" value={enquiries.new} icon={<Inbox className="size-6" aria-hidden />} href="/admin/enquiries?status=new" tone="alert" />
                        <Stat label="Open enquiries" value={enquiries.open} icon={<MailOpen className="size-6" aria-hidden />} href="/admin/enquiries" />
                        <Stat label="Unassigned" value={enquiries.unassigned} icon={<UserX className="size-6" aria-hidden />} href="/admin/enquiries?assigned=none" tone="alert" />
                        <Stat label="Received this month" value={enquiries.thisMonth} icon={<CircleAlert className="size-6" aria-hidden />} />
                    </div>

                    <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
                        <Card className="p-5">
                            <h2 className="text-base font-bold">Enquiries in the last 30 days</h2>
                            <div className="mt-4 flex h-40 items-end gap-[3px]" role="img" aria-label={`Daily enquiries for the last 30 days, peak ${max} per day`}>
                                {enquiries.daily.map((d) => (
                                    <div key={d.day} className="group relative flex-1">
                                        <div className="rounded-t bg-forest-500/80 transition-colors group-hover:bg-forest-700" style={{ height: `${Math.max(3, (d.total / max) * 160)}px` }} />
                                        <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-forest-950 px-2 py-1 text-xs text-white group-hover:block">
                                            {formatDate(d.day)}: {d.total}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-2 flex justify-between text-xs text-muted">
                                <span>{formatDate(enquiries.daily[0]?.day)}</span>
                                <span>Today</span>
                            </div>
                        </Card>
                        <Card className="p-5">
                            <h2 className="text-base font-bold">By request type</h2>
                            <ul className="mt-4 space-y-3">
                                {enquiries.byType.map((t) => {
                                    const total = enquiries.byType.reduce((s, x) => s + x.total, 0) || 1;
                                    return (
                                        <li key={t.label}>
                                            <div className="flex justify-between text-sm">
                                                <span>{t.label}</span>
                                                <span className="font-semibold">{t.total}</span>
                                            </div>
                                            <div className="mt-1 h-2 rounded-full bg-cream-200">
                                                <div className="h-2 rounded-full bg-gold-400" style={{ width: `${(t.total / total) * 100}%` }} />
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </Card>
                    </div>

                    <Card className="mt-6 overflow-hidden">
                        <div className="flex items-center justify-between border-b border-line px-5 py-3">
                            <h2 className="text-base font-bold">Latest enquiries</h2>
                            <Link href="/admin/enquiries" className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-forest-700">
                                View all <ArrowRight className="size-4" aria-hidden />
                            </Link>
                        </div>
                        <ul className="divide-y divide-line">
                            {enquiries.recent.map((e) => (
                                <li key={e.id}>
                                    <Link href={`/admin/enquiries/${e.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-cream">
                                        <span className="w-32 font-mono text-xs text-muted">{e.reference}</span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate font-semibold">
                                                {e.name}
                                                {e.company && <span className="font-normal text-muted"> · {e.company}</span>}
                                            </span>
                                            <span className="block truncate text-sm text-muted">
                                                {e.type}
                                                {e.product && ` · ${e.product}`}
                                            </span>
                                        </span>
                                        <StatusBadge status={e.status} label={e.statusLabel} />
                                        <span className="w-24 text-right text-xs text-muted">{e.createdAt}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Card>
                </>
            )}

            {content && (
                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                    <Card className="p-5">
                        <h2 className="text-base font-bold">Catalogue health</h2>
                        <p className="text-sm text-muted">Products with photos and summaries get more enquiries.</p>
                        <ul className="mt-4 space-y-2">
                            <li className="flex items-center justify-between gap-3 rounded-xl bg-cream px-4 py-3">
                                <span className="flex items-center gap-2">
                                    <Package className="size-5 text-forest-600" aria-hidden /> Visible products
                                </span>
                                <strong>{content.products}</strong>
                            </li>
                            <li>
                                <Link href="/admin/products" className="flex items-center justify-between gap-3 rounded-xl bg-cream px-4 py-3 hover:bg-cream-200">
                                    <span className="flex items-center gap-2">
                                        <ImageOff className="size-5 text-gold-700" aria-hidden /> Without photos
                                    </span>
                                    <strong>{content.withoutPhotos}</strong>
                                </Link>
                            </li>
                            <li className="flex items-center justify-between gap-3 rounded-xl bg-cream px-4 py-3">
                                <span className="flex items-center gap-2">
                                    <CircleAlert className="size-5 text-gold-700" aria-hidden /> Without a summary
                                </span>
                                <strong>{content.withoutDescription}</strong>
                            </li>
                            <li>
                                <Link href="/admin/products?is_active=0" className="flex items-center justify-between gap-3 rounded-xl bg-cream px-4 py-3 hover:bg-cream-200">
                                    <span className="flex items-center gap-2">
                                        <EyeOff className="size-5 text-muted" aria-hidden /> Hidden products
                                    </span>
                                    <strong>{content.hidden}</strong>
                                </Link>
                            </li>
                        </ul>
                    </Card>
                    <Card className="p-5">
                        <h2 className="text-base font-bold">Most viewed products</h2>
                        <ol className="mt-4 space-y-1">
                            {content.topViewed.map((p, i) => (
                                <li key={p.id}>
                                    <Link href={`/admin/products/${p.id}/edit`} className="flex min-h-11 items-center gap-3 rounded-xl px-2 hover:bg-cream">
                                        <span className="w-5 text-sm font-bold text-muted">{i + 1}</span>
                                        <span className="flex-1 truncate font-medium">{p.name}</span>
                                        <span className="text-sm text-muted">{p.view_count} views</span>
                                    </Link>
                                </li>
                            ))}
                        </ol>
                        <ButtonLink href="/admin/products/create" variant="secondary" className="mt-4" size="sm">
                            Add a product
                        </ButtonLink>
                    </Card>
                </div>
            )}
        </>
    );
}
