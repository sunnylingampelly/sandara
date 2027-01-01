import { Head, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { FieldInput, type FieldDef } from '@/Components/admin/FieldInput';
import { AdminHeader } from '@/Components/admin/ui';

// Field values come from a server-defined schema, so the form data is loosely typed.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFormData = Record<string, any>;
import { Button } from '@/Components/ui/Button';
import { Card } from '@/Components/ui/Misc';
import { cn } from '@/Utils';

interface Group {
    key: string;
    label: string;
    fields: { name: string; label: string; type: string; help: string | null }[];
}

export default function Settings({ groups, values }: { groups: Group[]; values: Record<string, unknown> }) {
    const [tab, setTab] = useState(groups[0]?.key);
    const imageKeys = groups.flatMap((g) => g.fields.filter((f) => f.type === 'image').map((f) => f.name));
    const initial: Record<string, unknown> = {};
    groups.forEach((g) =>
        g.fields.forEach((f) => {
            if (f.type === 'image') {
                initial[f.name] = null;
                initial[`remove_${f.name}`] = false;
            } else {
                initial[f.name] = values[f.name] ?? '';
            }
        }),
    );
    const form = useForm<AnyFormData>(initial);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/settings', { forceFormData: true, preserveScroll: true, preserveState: (page) => Object.keys((page.props as { errors?: object }).errors ?? {}).length > 0 });
    };

    const errorGroup = (g: Group) => g.fields.some((f) => form.errors[f.name as keyof typeof form.errors]);

    return (
        <>
            <Head title="Settings | SANDARA Aung Co., Limited admin" />
            <AdminHeader title="Settings" description="Contact details, social links, home page text and search engine defaults used across the website." />
            <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[14rem_1fr]">
                <nav aria-label="Settings sections" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
                    {groups.map((g) => (
                        <button
                            key={g.key}
                            type="button"
                            onClick={() => setTab(g.key)}
                            aria-pressed={tab === g.key}
                            className={cn('inline-flex min-h-11 shrink-0 items-center justify-between gap-2 rounded-xl px-4 text-left text-sm font-semibold', tab === g.key ? 'bg-forest-900 text-white' : 'bg-white text-forest-900 hover:bg-forest-50')}
                        >
                            {g.label}
                            {errorGroup(g) && <span className="size-2 rounded-full bg-danger" aria-label="Has errors" />}
                        </button>
                    ))}
                </nav>
                <div>
                    {groups.map((g) => (
                        <Card key={g.key} as="section" className={cn('p-5 sm:p-6', tab !== g.key && 'hidden')}>
                            <h2 className="mb-4 text-lg font-bold">{g.label}</h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {g.fields.map((f) => {
                                    const def: FieldDef = { ...f, section: g.label, width: 'full', help: f.help, rows: f.type === 'textarea' ? 3 : undefined };
                                    return (
                                        <FieldInput
                                            key={f.name}
                                            field={def}
                                            data={form.data}
                                            setData={(k, v) => form.setData(k, v)}
                                            errors={form.errors as Record<string, string>}
                                            current={imageKeys.includes(f.name) ? (values[f.name] as { path: string | null; url: string | null }) : null}
                                        />
                                    );
                                })}
                            </div>
                        </Card>
                    ))}
                    <div className="mt-4 flex justify-end">
                        <Button type="submit" size="lg" loading={form.processing} icon={<Save className="size-5" aria-hidden />}>
                            Save settings
                        </Button>
                    </div>
                </div>
            </form>
        </>
    );
}
