import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Mail, Phone, Send, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { AdminHeader, ConfirmDialog, StatusBadge } from '@/Components/admin/ui';
import { Button, ButtonLink } from '@/Components/ui/Button';
import { Field, Select, Textarea } from '@/Components/ui/Form';
import { Card } from '@/Components/ui/Misc';
import type { Option } from '@/Types';
import { WhatsAppIcon } from '@/Components/ui/WhatsAppIcon';
import { telHref, whatsappHref } from '@/Utils';

interface Enquiry {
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
    country: string | null;
    product: string | null;
    productUrl: string | null;
    quantity: string | null;
    destination: string | null;
    timeframe: string | null;
    preferredDate: string | null;
    preferredTime: string | null;
    message: string | null;
    sourceUrl: string | null;
    assignedTo: number | null;
    respondedAt: string | null;
    createdAt: string;
    notes: { id: number; body: string; author: string; createdAt: string }[];
}

export default function EnquiryShow({ enquiry, statuses, staff, canDelete }: { enquiry: Enquiry; statuses: Option[]; staff: Option[]; canDelete: boolean }) {
    const manage = useForm({ status: enquiry.status, assigned_to: enquiry.assignedTo ? String(enquiry.assignedTo) : '' });
    const note = useForm({ body: '' });
    const [confirm, setConfirm] = useState(false);

    const saveManage = (e: FormEvent) => {
        e.preventDefault();
        manage.transform((d) => ({ ...d, assigned_to: d.assigned_to || null }));
        manage.patch(`/admin/enquiries/${enquiry.id}`, { preserveScroll: true });
    };
    const addNote = (e: FormEvent) => {
        e.preventDefault();
        note.post(`/admin/enquiries/${enquiry.id}/notes`, { preserveScroll: true, onSuccess: () => note.reset() });
    };

    const details: [string, string | null][] = [
        ['Request type', enquiry.typeLabel],
        ['Product', enquiry.product],
        ['Quantity', enquiry.quantity],
        ['Destination', enquiry.destination],
        ['Timeframe', enquiry.timeframe],
        ['Preferred date', enquiry.preferredDate],
        ['Preferred time', enquiry.preferredTime],
        ['Country', enquiry.country],
        ['Received', enquiry.createdAt],
        ['First response', enquiry.respondedAt],
    ];
    const subject = encodeURIComponent(`Re: your ${enquiry.typeLabel.toLowerCase()} ${enquiry.reference}`);

    return (
        <>
            <Head title={`${enquiry.reference} | SANDARA Aung Co., Limited admin`} />
            <AdminHeader
                back={
                    <Link href="/admin/enquiries" className="-ml-2 mb-2 inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-forest-700 hover:bg-forest-50">
                        <ArrowLeft className="size-4" aria-hidden /> Enquiries
                    </Link>
                }
                title={
                    <span className="flex flex-wrap items-center gap-3">
                        {enquiry.name} <StatusBadge status={enquiry.status} label={enquiry.statusLabel} />
                    </span>
                }
                description={
                    <>
                        <span className="font-mono">{enquiry.reference}</span>
                        {enquiry.company && ` · ${enquiry.company}`}
                    </>
                }
            />

            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                <div className="space-y-6">
                    <Card className="p-5">
                        <div className="grid gap-2 sm:grid-cols-3">
                            <ButtonLink href={`mailto:${enquiry.email}?subject=${subject}`} icon={<Mail className="size-4" aria-hidden />} full>
                                Reply by email
                            </ButtonLink>
                            {enquiry.phone && (
                                <ButtonLink href={telHref(enquiry.phone)} variant="secondary" icon={<Phone className="size-4" aria-hidden />} full>
                                    Call
                                </ButtonLink>
                            )}
                            {enquiry.phone && (
                                <ButtonLink href={whatsappHref(enquiry.phone, `Hello ${enquiry.name}, this is SANDARA Aung Co., Limited about your request ${enquiry.reference}.`)} variant="secondary" icon={<WhatsAppIcon className="size-4" />} full>
                                    WhatsApp
                                </ButtonLink>
                            )}
                        </div>
                        <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-muted">Email</dt>
                                <dd className="break-all font-medium">{enquiry.email}</dd>
                            </div>
                            <div>
                                <dt className="text-muted">Phone</dt>
                                <dd className="font-medium">{enquiry.phone ?? '—'}</dd>
                            </div>
                            {details
                                .filter(([, v]) => v)
                                .map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-muted">{label}</dt>
                                        <dd className="font-medium">
                                            {label === 'Product' && enquiry.productUrl ? (
                                                <a href={enquiry.productUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-forest-700 underline">
                                                    {value} <ExternalLink className="size-3.5" aria-hidden />
                                                </a>
                                            ) : (
                                                value
                                            )}
                                        </dd>
                                    </div>
                                ))}
                        </dl>
                        {enquiry.message && (
                            <div className="mt-5">
                                <h2 className="text-sm text-muted">Message</h2>
                                <p className="mt-1 whitespace-pre-line rounded-xl bg-cream p-4 leading-relaxed">{enquiry.message}</p>
                            </div>
                        )}
                        {enquiry.sourceUrl && <p className="mt-4 break-all text-xs text-muted">Sent from {enquiry.sourceUrl}</p>}
                    </Card>

                    <Card className="p-5">
                        <h2 className="text-base font-bold">Notes and history</h2>
                        <form onSubmit={addNote} className="mt-3 space-y-2">
                            <Field label="Add an internal note" error={note.errors.body}>
                                {(a) => <Textarea {...a} rows={3} value={note.data.body} onChange={(e) => note.setData('body', e.target.value)} placeholder="e.g. Sent price list, waiting for sample approval" />}
                            </Field>
                            <Button type="submit" size="sm" loading={note.processing} icon={<Send className="size-4" aria-hidden />}>
                                Add note
                            </Button>
                        </form>
                        <ol className="mt-5 space-y-3">
                            {enquiry.notes.map((n) => (
                                <li key={n.id} className="rounded-xl border border-line p-3">
                                    <p className="whitespace-pre-line text-sm">{n.body}</p>
                                    <p className="mt-1 text-xs text-muted">
                                        {n.author} · {n.createdAt}
                                    </p>
                                </li>
                            ))}
                            {enquiry.notes.length === 0 && <li className="text-sm text-muted">No notes yet.</li>}
                        </ol>
                    </Card>
                </div>

                <aside className="space-y-4">
                    <Card className="p-5">
                        <form onSubmit={saveManage} className="space-y-4">
                            <h2 className="text-base font-bold">Manage</h2>
                            <Field label="Status" error={manage.errors.status}>
                                {(a) => (
                                    <Select {...a} value={manage.data.status} onChange={(e) => manage.setData('status', e.target.value)}>
                                        {statuses.map((s) => (
                                            <option key={s.value} value={String(s.value)}>
                                                {s.label}
                                            </option>
                                        ))}
                                    </Select>
                                )}
                            </Field>
                            <Field label="Assigned to" error={manage.errors.assigned_to}>
                                {(a) => (
                                    <Select {...a} value={manage.data.assigned_to} onChange={(e) => manage.setData('assigned_to', e.target.value)}>
                                        <option value="">Unassigned</option>
                                        {staff.map((s) => (
                                            <option key={s.value} value={String(s.value)}>
                                                {s.label}
                                            </option>
                                        ))}
                                    </Select>
                                )}
                            </Field>
                            <Button type="submit" full loading={manage.processing} disabled={!manage.isDirty}>
                                Save
                            </Button>
                        </form>
                    </Card>
                    {canDelete && (
                        <Button variant="ghost" className="text-danger" full icon={<Trash2 className="size-4" aria-hidden />} onClick={() => setConfirm(true)}>
                            Delete enquiry
                        </Button>
                    )}
                </aside>
            </div>
            <ConfirmDialog
                open={confirm}
                title="Delete this enquiry?"
                message="The enquiry and its notes will be removed from the admin panel."
                onClose={() => setConfirm(false)}
                onConfirm={() => router.delete(`/admin/enquiries/${enquiry.id}`)}
            />
        </>
    );
}
