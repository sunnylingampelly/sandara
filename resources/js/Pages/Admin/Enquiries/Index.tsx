import { Head, Link, router } from '@inertiajs/react';
import { Download, Inbox, Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { AdminHeader, StatusBadge, xsrfHeaders } from '@/Components/admin/ui';
import { ButtonLink } from '@/Components/ui/Button';
import { Select } from '@/Components/ui/Form';
import { Card, EmptyState } from '@/Components/ui/Misc';
import { Pagination } from '@/Components/ui/Pagination';
import type { Option, Paginated } from '@/Types';
import { cn } from '@/Utils';

interface Row {
    id: number;
    reference: string;
    type: string;
    typeLabel: string;
    status: string;
    statusLabel: string;
    name: string;
    company: string | null;
    email: string;
    phone: string | null;
    product: string | null;
    assignee: string | null;
    createdAt: string;
    createdAgo: string;
}

interface Props {
    enquiries: Paginated<Row>;
    filters: Record<string, string>;
    statuses: Option[];
    types: Option[];
    staff: Option[];
    counts: Record<string, number>;
}

export default function EnquiriesIndex({ enquiries, filters, statuses, types, staff, counts }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [rows, setRows] = useState<Record<number, { status: string; statusLabel: string }>>({});
    const [saving, setSaving] = useState<number | null>(null);
    const total = Object.values(counts).reduce((a, b) => a + Number(b), 0);

    const apply = (params: Record<string, string>) =>
        router.get('/admin/enquiries', Object.fromEntries(Object.entries({ ...filters, search, ...params }).filter(([, v]) => v)), { preserveState: true, replace: true });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        apply({ search });
    };

    /** Inline status change through the JSON endpoint, without reloading the list. */
    const changeStatus = async (row: Row, status: string) => {
        setSaving(row.id);
        try {
            const res = await fetch(`/api/admin/enquiries/${row.id}/status`, { method: 'PATCH', headers: xsrfHeaders(), credentials: 'same-origin', body: JSON.stringify({ status }) });
            if (!res.ok) throw new Error();
            const json = (await res.json()) as { status: string; statusLabel: string };
            setRows((r) => ({ ...r, [row.id]: json }));
        } catch {
            alert('The status could not be saved. Please reload the page and try again.');
        } finally {
            setSaving(null);
        }
    };

    const exportUrl = `/admin/enquiries/export?${new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][]).toString()}`;

    return (
        <>
            <Head title="Enquiries | SANDARA Aung Co., Limited admin" />
            <AdminHeader
                title="Enquiries"
                description="Product enquiries, quotation requests, callbacks and messages from the website."
                actions={
                    <ButtonLink href={exportUrl} variant="secondary" external icon={<Download className="size-4" aria-hidden />}>
                        Export CSV
                    </ButtonLink>
                }
            />

            <nav aria-label="Filter by status" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                {[{ value: '', label: 'All' }, ...statuses].map((s) => {
                    const on = (filters.status ?? '') === s.value;
                    const count = s.value ? (counts[s.value] ?? 0) : total;
                    return (
                        <button
                            key={s.value}
                            type="button"
                            onClick={() => apply({ status: String(s.value) })}
                            aria-pressed={on}
                            className={cn('inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold', on ? 'border-forest-900 bg-forest-900 text-white' : 'border-line bg-white')}
                        >
                            {s.label} <span className={cn('rounded-full px-1.5 text-xs', on ? 'bg-white/20' : 'bg-cream')}>{count}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="mb-4 flex flex-col gap-2 md:flex-row">
                <form onSubmit={submit} role="search" className="relative flex-1">
                    <label htmlFor="enq-search" className="sr-only">
                        Search enquiries
                    </label>
                    <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
                    <input
                        id="enq-search"
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Reference, name, email, company or product"
                        className="block min-h-12 w-full rounded-xl border border-line bg-white pl-12 pr-4 focus:border-forest-500 focus:outline-none focus:ring-3 focus:ring-forest-100"
                    />
                </form>
                <Select aria-label="Request type" value={filters.type ?? ''} onChange={(e) => apply({ type: e.target.value })} className="md:w-52">
                    <option value="">All request types</option>
                    {types.map((t) => (
                        <option key={t.value} value={String(t.value)}>
                            {t.label}
                        </option>
                    ))}
                </Select>
                <Select aria-label="Assigned to" value={filters.assigned ?? ''} onChange={(e) => apply({ assigned: e.target.value })} className="md:w-52">
                    <option value="">Anyone</option>
                    <option value="none">Unassigned</option>
                    {staff.map((s) => (
                        <option key={s.value} value={String(s.value)}>
                            {s.label}
                        </option>
                    ))}
                </Select>
            </div>

            {enquiries.data.length === 0 ? (
                <EmptyState icon={<Inbox />} title="No enquiries match these filters" />
            ) : (
                <Card className="overflow-hidden">
                    <ul className="divide-y divide-line">
                        {enquiries.data.map((row) => {
                            const state = rows[row.id] ?? { status: row.status, statusLabel: row.statusLabel };
                            return (
                                <li key={row.id} className={cn('grid gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center', state.status === 'new' && 'bg-gold-50/50')}>
                                    <Link href={`/admin/enquiries/${row.id}`} className="min-w-0">
                                        <span className="flex flex-wrap items-center gap-2">
                                            <span className="font-semibold text-forest-950">{row.name}</span>
                                            {row.company && <span className="text-sm text-muted">{row.company}</span>}
                                            <StatusBadge status={state.status} label={state.statusLabel} />
                                        </span>
                                        <span className="mt-1 block truncate text-sm text-muted">
                                            <span className="font-mono text-xs">{row.reference}</span> · {row.typeLabel}
                                            {row.product && ` · ${row.product}`} · {row.createdAgo}
                                            {row.assignee && ` · ${row.assignee}`}
                                        </span>
                                    </Link>
                                    <Select
                                        aria-label={`Status for ${row.reference}`}
                                        value={state.status}
                                        disabled={saving === row.id}
                                        onChange={(e) => changeStatus(row, e.target.value)}
                                        className="min-h-11 py-2 md:w-44"
                                    >
                                        {statuses.map((s) => (
                                            <option key={s.value} value={String(s.value)}>
                                                {s.label}
                                            </option>
                                        ))}
                                    </Select>
                                </li>
                            );
                        })}
                    </ul>
                </Card>
            )}
            <Pagination meta={enquiries} className="mt-6" />
        </>
    );
}
