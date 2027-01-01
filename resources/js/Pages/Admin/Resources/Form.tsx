import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Save, Trash2 } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { FieldInput, type FieldDef } from '@/Components/admin/FieldInput';
import { AdminHeader, ConfirmDialog } from '@/Components/admin/ui';

// Field values come from a server-defined schema, so the form data is loosely typed.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFormData = Record<string, any>;
import { Button, ButtonLink } from '@/Components/ui/Button';
import { Card } from '@/Components/ui/Misc';

interface Props {
    resource: { slug: string; singular: string; plural: string; description: string };
    record: { id: number; title: string; publicUrl: string | null; canDelete: boolean; updatedAt: string | null } | null;
    fields: FieldDef[];
    values: Record<string, unknown>;
}

type FileValue = { path: string | null; url: string | null };

function initialData(fields: FieldDef[], values: Record<string, unknown>) {
    const data: Record<string, unknown> = { __slugTouched: false };
    for (const f of fields) {
        switch (f.type) {
            case 'image':
            case 'file':
                data[f.name] = null;
                data[`remove_${f.name}`] = false;
                break;
            case 'gallery':
                data.images_sync = true;
                data.images_existing = (f.items ?? []).map((i) => ({ id: i.id, url: i.url, alt: i.alt ?? '' }));
                data.images_new = [];
                break;
            case 'attachments':
                data.attachments_sync = true;
                data.attachments_existing = (f.items ?? []).map((i) => ({ path: i.path, label: i.label ?? '', url: i.url }));
                data.attachments_new = [];
                break;
            default:
                data[f.name] = values[f.name] ?? (f.type === 'toggle' ? false : f.type === 'list' || f.type === 'keyvalue' ? [] : '');
        }
    }
    return data;
}

export default function ResourceForm({ resource, record, fields, values }: Props) {
    const base = `/admin/${resource.slug}`;
    const form = useForm<AnyFormData>(initialData(fields, values));
    const [confirm, setConfirm] = useState(false);
    const slugField = fields.find((f) => f.type === 'slug');

    const sections = useMemo(() => {
        const map = new Map<string, FieldDef[]>();
        fields.forEach((f) => map.set(f.section, [...(map.get(f.section) ?? []), f]));
        return Array.from(map.entries());
    }, [fields]);

    const setField = (key: string, value: unknown) => {
        form.setData((prev: AnyFormData) => {
            const next = { ...prev, [key]: value };
            // Auto-fill the slug from its source field on new records until the editor changes it.
            if (slugField && !record && !prev.__slugTouched && key === slugField.source && !slugField.readonly) {
                next[slugField.name] = String(value)
                    .toLowerCase()
                    .normalize('NFKD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-+|-+$/g, '');
            }
            return next;
        });
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((data) => {
            const { __slugTouched, ...rest } = data;
            void __slugTouched;
            return rest;
        });
        form.post(record ? `${base}/${record.id}` : base, {
            forceFormData: true,
            preserveScroll: true,
            // Keep what was typed when validation fails; remount with fresh server data after a save.
            preserveState: (page) => Object.keys((page.props as { errors?: object }).errors ?? {}).length > 0,
        });
    };

    const errorCount = Object.keys(form.errors).length;

    return (
        <>
            <Head title={`${record ? `Edit ${record.title}` : `New ${resource.singular.toLowerCase()}`} | SANDARA Aung Co., Limited admin`} />
            <AdminHeader
                back={
                    <Link href={base} className="-ml-2 mb-2 inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-forest-700 hover:bg-forest-50">
                        <ArrowLeft className="size-4" aria-hidden /> {resource.plural}
                    </Link>
                }
                title={record ? record.title : `New ${resource.singular.toLowerCase()}`}
                description={record?.updatedAt ? `Last saved ${record.updatedAt}` : undefined}
                actions={
                    record?.publicUrl && (
                        <ButtonLink href={record.publicUrl} variant="secondary" icon={<ExternalLink className="size-4" aria-hidden />}>
                            View on website
                        </ButtonLink>
                    )
                }
            />

            <form onSubmit={submit} className="space-y-6 pb-24" noValidate>
                {errorCount > 0 && (
                    <div role="alert" className="rounded-2xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
                        Please fix the {errorCount === 1 ? 'highlighted field' : `${errorCount} highlighted fields`} below.
                    </div>
                )}
                {sections.map(([section, sectionFields]) => (
                    <Card key={section} as="section" className="p-5 sm:p-6">
                        <h2 className="mb-4 text-lg font-bold">{section}</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {sectionFields.map((f) => (
                                <FieldInput key={f.name} field={f} data={form.data} setData={setField} errors={form.errors as Record<string, string>} current={f.type === 'image' || f.type === 'file' ? (values[f.name] as FileValue) : null} />
                            ))}
                        </div>
                    </Card>
                ))}

                <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 px-4 py-3 pb-safe backdrop-blur lg:left-72">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:px-2 lg:px-4">
                        {record?.canDelete ? (
                            <Button variant="ghost" className="text-danger" icon={<Trash2 className="size-4" aria-hidden />} onClick={() => setConfirm(true)}>
                                <span className="hidden sm:inline">Delete</span>
                            </Button>
                        ) : (
                            <span />
                        )}
                        <div className="flex gap-2">
                            <span className="hidden sm:block">
                                <ButtonLink href={base} variant="secondary">
                                    Cancel
                                </ButtonLink>
                            </span>
                            <Button type="submit" loading={form.processing} icon={<Save className="size-5" aria-hidden />}>
                                {record ? 'Save changes' : `Create ${resource.singular.toLowerCase()}`}
                            </Button>
                        </div>
                    </div>
                    {form.progress && (
                        <div className="absolute inset-x-0 top-0 h-1 bg-forest-100">
                            <div className="h-1 bg-gold-400 transition-all" style={{ width: `${form.progress.percentage ?? 0}%` }} />
                        </div>
                    )}
                </div>
            </form>

            {record && (
                <ConfirmDialog
                    open={confirm}
                    title={`Delete ${resource.singular.toLowerCase()}?`}
                    message={<>“{record.title}” will be removed from the website. This cannot be undone.</>}
                    onClose={() => setConfirm(false)}
                    onConfirm={() => router.delete(`${base}/${record.id}`)}
                />
            )}
        </>
    );
}
