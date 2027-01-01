import { Head, Link, router } from '@inertiajs/react';
import { Check, ExternalLink, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { AdminHeader, ConfirmDialog, StatusBadge } from '@/Components/admin/ui';
import { ButtonLink } from '@/Components/ui/Button';
import { Select } from '@/Components/ui/Form';
import { Badge, Card, EmptyState } from '@/Components/ui/Misc';
import { Pagination } from '@/Components/ui/Pagination';
import type { Option, Paginated } from '@/Types';
import { formatDate } from '@/Utils';

interface Column {
    key: string;
    label: string;
    type?: string;
}

type Row = Record<string, unknown> & { id: number; can: { update: boolean; delete: boolean }; publicUrl: string | null };

interface Props {
    resource: { slug: string; singular: string; plural: string; description: string };
    columns: Column[];
    filters: { key: string; label: string; options: Option[] }[];
    query: Record<string, string>;
    records: Paginated<Row>;
    canCreate: boolean;
}

function Cell({ column, row, slug }: { column: Column; row: Row; slug: string }) {
    const value = row[column.key];
    switch (column.type) {
        case 'image':
            return value ? <img src={String(value)} alt="" className="size-11 rounded-lg object-cover" loading="lazy" /> : <span className="block size-11 rounded-lg bg-cream-200" aria-hidden />;
        case 'title':
            return row.can.update ? (
                <Link href={`/admin/${slug}/${row.id}/edit`} className="font-semibold text-forest-950 hover:underline">
                    {String(value ?? '—')}
                </Link>
            ) : (
                <span className="font-semibold">{String(value ?? '—')}</span>
            );
        case 'boolean':
            return value ? (
                <span className="inline-flex items-center gap-1 text-sm font-medium text-forest-700">
                    <Check className="size-4" aria-hidden /> Yes
                </span>
            ) : (
                <span className="inline-flex items-center gap-1 text-sm text-muted">
                    <X className="size-4" aria-hidden /> No
                </span>
            );
        case 'badge':
            return value ? <StatusBadge status={String(value)} label={String(value).replace(/_/g, ' ')} /> : null;
        case 'date':
            return <span className="whitespace-nowrap text-sm text-muted">{value ? formatDate(String(value)) : '—'}</span>;
        case 'number':
            return <span className="tabular-nums">{String(value ?? 0)}</span>;
        case 'link':
            return value ? (
                <a href={String(value)} target="_blank" rel="noopener" className="text-sm font-semibold text-forest-700 underline">
                    Open
                </a>
            ) : (
                <Badge tone="gold">Missing</Badge>
            );
        case 'code':
            return <code className="rounded bg-cream px-1.5 py-0.5 text-sm">/{String(value)}</code>;
        default:
            return <span className="text-sm">{value === null || value === undefined || value === '' ? '—' : String(value)}</span>;
    }
}

export default function ResourceIndex({ resource, columns, filters, query, records, canCreate }: Props) {
    const [search, setSearch] = useState(query.search ?? '');
    const [toDelete, setToDelete] = useState<Row | null>(null);
    const [deleting, setDeleting] = useState(false);
    const base = `/admin/${resource.slug}`;
    const titleCol = columns.find((c) => c.type === 'title')?.key ?? columns[0].key;

    const apply = (params: Record<string, string>) => router.get(base, Object.fromEntries(Object.entries({ ...query, search, ...params }).filter(([, v]) => v !== '' && v !== undefined)), { preserveState: true, replace: true });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        apply({ search });
    };

    const confirmDelete = () => {
        if (!toDelete) return;
        setDeleting(true);
        router.delete(`${base}/${toDelete.id}`, { preserveScroll: true, onFinish: () => (setDeleting(false), setToDelete(null)) });
    };

    return (
        <>
            <Head title={`${resource.plural} | SANDARA Aung Co., Limited admin`} />
            <AdminHeader
                title={resource.plural}
                description={resource.description}
                actions={
                    canCreate && (
                        <ButtonLink href={`${base}/create`} icon={<Plus className="size-5" aria-hidden />}>
                            Add {resource.singular.toLowerCase()}
                        </ButtonLink>
                    )
                }
            />

            <div className="mb-4 flex flex-col gap-2 md:flex-row">
                <form onSubmit={submit} className="relative flex-1" role="search">
                    <label htmlFor="admin-search" className="sr-only">
                        Search {resource.plural}
                    </label>
                    <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
                    <input
                        id="admin-search"
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={`Search ${resource.plural.toLowerCase()}`}
                        className="block min-h-12 w-full rounded-xl border border-line bg-white pl-12 pr-4 focus:border-forest-500 focus:outline-none focus:ring-3 focus:ring-forest-100"
                    />
                </form>
                {filters.map((f) => (
                    <Select key={f.key} aria-label={f.label} value={query[f.key] ?? ''} onChange={(e) => apply({ [f.key]: e.target.value })} className="md:w-52">
                        <option value="">{f.label}</option>
                        {f.options.map((o) => (
                            <option key={o.value} value={String(o.value)}>
                                {o.label}
                            </option>
                        ))}
                    </Select>
                ))}
            </div>

            <p className="mb-2 text-sm text-muted">{records.total} total</p>

            {records.data.length === 0 ? (
                <EmptyState icon={<Search />} title={`No ${resource.plural.toLowerCase()} found`} action={canCreate && <ButtonLink href={`${base}/create`}>Add {resource.singular.toLowerCase()}</ButtonLink>} />
            ) : (
                <Card className="overflow-hidden">
                    {/* Desktop table */}
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full text-left">
                            <thead className="border-b border-line bg-cream/60 text-xs uppercase tracking-wider text-muted">
                                <tr>
                                    {columns.map((c) => (
                                        <th key={c.key} scope="col" className="px-4 py-3 font-semibold">
                                            {c.label || <span className="sr-only">Image</span>}
                                        </th>
                                    ))}
                                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {records.data.map((row) => (
                                    <tr key={row.id} className="hover:bg-cream/50">
                                        {columns.map((c) => (
                                            <td key={c.key} className={c.type === 'image' ? 'w-16 px-4 py-2' : 'px-4 py-3'}>
                                                <Cell column={c} row={row} slug={resource.slug} />
                                            </td>
                                        ))}
                                        <td className="px-4 py-2">
                                            <div className="flex justify-end gap-1">
                                                {row.publicUrl && (
                                                    <a href={row.publicUrl} target="_blank" rel="noopener" className="inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-cream" aria-label="View on website">
                                                        <ExternalLink className="size-4" aria-hidden />
                                                    </a>
                                                )}
                                                {row.can.update && (
                                                    <Link href={`${base}/${row.id}/edit`} className="inline-flex size-10 items-center justify-center rounded-lg text-forest-700 hover:bg-forest-50" aria-label={`Edit ${String(row[titleCol])}`}>
                                                        <Pencil className="size-4" aria-hidden />
                                                    </Link>
                                                )}
                                                {row.can.delete && (
                                                    <button type="button" onClick={() => setToDelete(row)} className="inline-flex size-10 items-center justify-center rounded-lg text-danger hover:bg-danger-50" aria-label={`Delete ${String(row[titleCol])}`}>
                                                        <Trash2 className="size-4" aria-hidden />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Mobile list */}
                    <ul className="divide-y divide-line md:hidden">
                        {records.data.map((row) => {
                            const image = columns.find((c) => c.type === 'image');
                            const rest = columns.filter((c) => c.type !== 'image' && c.type !== 'title').slice(0, 3);
                            return (
                                <li key={row.id} className="flex items-center gap-3 p-3">
                                    {image && <Cell column={image} row={row} slug={resource.slug} />}
                                    <Link href={row.can.update ? `${base}/${row.id}/edit` : '#'} className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold">{String(row[titleCol] ?? '—')}</span>
                                        <span className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                                            {rest.map((c) => (
                                                <span key={c.key} className="inline-flex items-center gap-1">
                                                    {c.label}: <Cell column={c} row={row} slug={resource.slug} />
                                                </span>
                                            ))}
                                        </span>
                                    </Link>
                                    {row.can.delete && (
                                        <button type="button" onClick={() => setToDelete(row)} className="inline-flex size-11 items-center justify-center rounded-lg text-danger" aria-label={`Delete ${String(row[titleCol])}`}>
                                            <Trash2 className="size-4" aria-hidden />
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </Card>
            )}
            <Pagination meta={records} className="mt-6" />

            <ConfirmDialog
                open={toDelete !== null}
                title={`Delete ${resource.singular.toLowerCase()}?`}
                message={
                    <>
                        “{String(toDelete?.[titleCol] ?? '')}” will be removed from the website. This cannot be undone.
                    </>
                }
                onConfirm={confirmDelete}
                onClose={() => setToDelete(null)}
                processing={deleting}
            />
        </>
    );
}
