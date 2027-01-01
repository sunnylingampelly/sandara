import { ArrowDown, ArrowUp, Bold, FileText, Heading2, ImagePlus, Link2, List, Plus, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { Button } from '@/Components/ui/Button';
import { controlClasses, Field, Input, Select, Textarea } from '@/Components/ui/Form';
import { cn } from '@/Utils';

export interface FieldDef {
    name: string;
    label: string;
    type: string;
    section: string;
    width: 'full' | 'half';
    required?: boolean;
    help?: string | null;
    placeholder?: string;
    options?: { value: string | number; label: string }[];
    maxLength?: number;
    rows?: number;
    source?: string;
    prefix?: string;
    readonly?: boolean;
    accept?: string;
    items?: { id?: number; path?: string; url: string | null; alt?: string | null; label?: string | null }[];
}

export type FormData = Record<string, unknown>;

interface Props {
    field: FieldDef;
    data: FormData;
    setData: (key: string, value: unknown) => void;
    errors: Record<string, string>;
    current?: { path: string | null; url: string | null } | null;
}

function slugify(value: string) {
    return value
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 180);
}

function firstError(errors: Record<string, string>, name: string) {
    if (errors[name]) return errors[name];
    const key = Object.keys(errors).find((k) => k.startsWith(`${name}.`) || k.startsWith(`${name}_`));
    return key ? errors[key] : undefined;
}

function FilePreview({ file }: { file: File }) {
    const url = useMemo(() => (file.type.startsWith('image/') ? URL.createObjectURL(file) : null), [file]);
    useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
    return url ? <img src={url} alt="" className="size-full object-cover" /> : <FileText className="size-8 text-forest-600" aria-hidden />;
}

/** Minimal formatting toolbar so non-technical editors can write Markdown. */
function MarkdownInput({ id, value, onChange, rows, a }: { id: string; value: string; onChange: (v: string) => void; rows?: number; a: object }) {
    const ref = useRef<HTMLTextAreaElement>(null);
    const wrap = (before: string, after = '', placeholder = 'text') => {
        const el = ref.current;
        if (!el) return;
        const { selectionStart: s, selectionEnd: e } = el;
        const selected = value.slice(s, e) || placeholder;
        const next = value.slice(0, s) + before + selected + after + value.slice(e);
        onChange(next);
        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(s + before.length, s + before.length + selected.length);
        });
    };
    const tools = [
        { label: 'Bold', icon: Bold, run: () => wrap('**', '**') },
        { label: 'Heading', icon: Heading2, run: () => wrap('\n## ', '\n', 'Heading') },
        { label: 'Bullet list', icon: List, run: () => wrap('\n- ', '', 'List item') },
        { label: 'Link', icon: Link2, run: () => wrap('[', '](https://)', 'link text') },
    ];
    return (
        <div className="overflow-hidden rounded-xl border border-line bg-white focus-within:border-forest-500 focus-within:ring-3 focus-within:ring-forest-100">
            <div className="flex gap-1 border-b border-line bg-cream/60 p-1" role="toolbar" aria-label="Formatting">
                {tools.map(({ label, icon: Icon, run }) => (
                    <button key={label} type="button" onClick={run} className="inline-flex size-10 items-center justify-center rounded-lg text-forest-800 hover:bg-white" aria-label={label} title={label}>
                        <Icon className="size-4" aria-hidden />
                    </button>
                ))}
            </div>
            <textarea ref={ref} id={id} rows={rows ?? 10} value={value} onChange={(e) => onChange(e.target.value)} className="block w-full resize-y border-0 px-4 py-3 font-mono text-sm leading-relaxed focus:outline-none" {...a} />
        </div>
    );
}

export function FieldInput({ field, data, setData, errors, current }: Props) {
    const value = data[field.name];
    const error = firstError(errors, field.name);
    const common = { label: field.label, required: field.required, error, hint: field.help ?? undefined, className: field.width === 'half' ? '' : 'sm:col-span-2' };

    switch (field.type) {
        case 'toggle':
            return (
                <div className={cn(common.className, 'flex items-start justify-between gap-4 rounded-xl border border-line bg-white p-4')}>
                    <div>
                        <label htmlFor={`f-${field.name}`} className="font-semibold text-forest-950">
                            {field.label}
                        </label>
                        {field.help && <p className="text-sm text-muted">{field.help}</p>}
                        {error && <p className="text-sm text-danger">{error}</p>}
                    </div>
                    <button
                        id={`f-${field.name}`}
                        type="button"
                        role="switch"
                        aria-checked={Boolean(value)}
                        onClick={() => setData(field.name, !value)}
                        className={cn('relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors', value ? 'bg-forest-600' : 'bg-line')}
                    >
                        <span className={cn('inline-block size-6 rounded-full bg-white shadow transition-transform', value ? 'translate-x-7' : 'translate-x-1')} />
                    </button>
                </div>
            );

        case 'select':
            return (
                <Field {...common}>
                    {(a) => (
                        <Select {...a} value={value === null || value === undefined ? '' : String(value)} onChange={(e) => setData(field.name, e.target.value)}>
                            {(!field.required || field.placeholder) && <option value="">{field.placeholder ?? 'None'}</option>}
                            {field.required && !field.placeholder && (value === '' || value === null) && <option value="">Select…</option>}
                            {field.options?.map((o) => (
                                <option key={o.value} value={String(o.value)}>
                                    {o.label}
                                </option>
                            ))}
                        </Select>
                    )}
                </Field>
            );

        case 'textarea':
            return (
                <Field {...common}>
                    {(a) => <Textarea {...a} rows={field.rows ?? 3} maxLength={field.maxLength} value={(value as string) ?? ''} placeholder={field.placeholder} onChange={(e) => setData(field.name, e.target.value)} />}
                </Field>
            );

        case 'markdown':
            return (
                <Field {...common}>
                    {(a) => <MarkdownInput id={a.id} a={{ 'aria-invalid': a['aria-invalid'], 'aria-describedby': a['aria-describedby'] }} rows={field.rows} value={(value as string) ?? ''} onChange={(v) => setData(field.name, v)} />}
                </Field>
            );

        case 'slug':
            return (
                <Field {...common}>
                    {(a) => (
                        <div className="flex items-stretch overflow-hidden rounded-xl border border-line bg-white focus-within:border-forest-500 focus-within:ring-3 focus-within:ring-forest-100">
                            {field.prefix && <span className="hidden items-center border-r border-line bg-cream px-3 text-sm text-muted sm:flex">{field.prefix}</span>}
                            <input
                                {...a}
                                readOnly={field.readonly}
                                value={(value as string) ?? ''}
                                onChange={(e) => {
                                    setData(field.name, slugify(e.target.value));
                                    setData('__slugTouched', true);
                                }}
                                className="min-h-12 w-full border-0 px-3 font-mono text-sm focus:outline-none read-only:bg-cream-200"
                            />
                        </div>
                    )}
                </Field>
            );

        case 'image':
        case 'file': {
            const file = value instanceof File ? value : null;
            const removing = Boolean(data[`remove_${field.name}`]);
            const existing = !removing && current?.path ? current : null;
            const isImage = field.type === 'image';
            return (
                <Field {...common}>
                    {(a) => (
                        <div className="flex items-center gap-4 rounded-xl border border-dashed border-forest-200 bg-white p-3">
                            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-cream-200">
                                {file ? (
                                    <FilePreview file={file} />
                                ) : existing?.url && isImage ? (
                                    <img src={existing.url} alt="" className="size-full object-cover" />
                                ) : existing ? (
                                    <FileText className="size-8 text-forest-600" aria-hidden />
                                ) : isImage ? (
                                    <ImagePlus className="size-7 text-forest-300" aria-hidden />
                                ) : (
                                    <Upload className="size-7 text-forest-300" aria-hidden />
                                )}
                            </div>
                            <div className="min-w-0 flex-1 space-y-2">
                                <p className="truncate text-sm text-muted">
                                    {file ? file.name : existing ? (existing.url ? <a href={existing.url} target="_blank" rel="noopener" className="font-medium text-forest-700 underline">Current file</a> : 'Current file') : 'No file uploaded'}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold hover:bg-cream focus-within:ring-3 focus-within:ring-gold-300">
                                        <Upload className="size-4" aria-hidden />
                                        {file || existing ? 'Replace' : 'Upload'}
                                        <input
                                            {...a}
                                            type="file"
                                            className="sr-only"
                                            accept={field.accept ?? (isImage ? 'image/jpeg,image/png,image/webp' : undefined)}
                                            onChange={(e) => {
                                                setData(field.name, e.target.files?.[0] ?? null);
                                                setData(`remove_${field.name}`, false);
                                            }}
                                        />
                                    </label>
                                    {(file || existing) && (
                                        <button
                                            type="button"
                                            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-danger hover:bg-danger-50"
                                            onClick={() => {
                                                setData(field.name, null);
                                                if (existing) setData(`remove_${field.name}`, true);
                                            }}
                                        >
                                            <X className="size-4" aria-hidden /> Remove
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </Field>
            );
        }

        case 'list': {
            const items = (value as string[]) ?? [];
            return (
                <fieldset className={common.className}>
                    <legend className="mb-1.5 text-sm font-semibold text-forest-950">{field.label}</legend>
                    {field.help && <p className="mb-2 text-sm text-muted">{field.help}</p>}
                    <div className="space-y-2">
                        {items.map((item, i) => (
                            <div key={i} className="flex gap-2">
                                <Input aria-label={`${field.label} ${i + 1}`} value={item} onChange={(e) => setData(field.name, items.map((v, j) => (j === i ? e.target.value : v)))} />
                                <Button variant="ghost" className="w-12 shrink-0 px-0" aria-label="Remove" onClick={() => setData(field.name, items.filter((_, j) => j !== i))}>
                                    <Trash2 className="size-4 text-danger" aria-hidden />
                                </Button>
                            </div>
                        ))}
                        <Button variant="secondary" size="sm" icon={<Plus className="size-4" aria-hidden />} onClick={() => setData(field.name, [...items, ''])}>
                            Add item
                        </Button>
                    </div>
                    {error && <p className="mt-1 text-sm text-danger">{error}</p>}
                </fieldset>
            );
        }

        case 'keyvalue': {
            const rows = (value as { label: string; value: string }[]) ?? [];
            const update = (i: number, key: 'label' | 'value', v: string) => setData(field.name, rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
            return (
                <fieldset className={common.className}>
                    <legend className="mb-1.5 text-sm font-semibold text-forest-950">{field.label}</legend>
                    {field.help && <p className="mb-2 text-sm text-muted">{field.help}</p>}
                    <div className="space-y-2">
                        {rows.map((row, i) => (
                            <div key={i} className="grid grid-cols-[1fr_1fr_3rem] gap-2">
                                <Input aria-label={`Specification ${i + 1} name`} placeholder="Name" value={row.label} onChange={(e) => update(i, 'label', e.target.value)} />
                                <Input aria-label={`Specification ${i + 1} value`} placeholder="Value" value={row.value} onChange={(e) => update(i, 'value', e.target.value)} />
                                <Button variant="ghost" className="px-0" aria-label="Remove row" onClick={() => setData(field.name, rows.filter((_, j) => j !== i))}>
                                    <Trash2 className="size-4 text-danger" aria-hidden />
                                </Button>
                            </div>
                        ))}
                        <Button variant="secondary" size="sm" icon={<Plus className="size-4" aria-hidden />} onClick={() => setData(field.name, [...rows, { label: '', value: '' }])}>
                            Add specification
                        </Button>
                    </div>
                    {error && <p className="mt-1 text-sm text-danger">{error}</p>}
                </fieldset>
            );
        }

        case 'gallery': {
            const existing = (data.images_existing as { id: number; url: string; alt: string }[]) ?? [];
            const added = (data.images_new as File[]) ?? [];
            const move = (i: number, d: number) => {
                const next = [...existing];
                const [item] = next.splice(i, 1);
                next.splice(i + d, 0, item);
                setData('images_existing', next);
            };
            return (
                <div className="sm:col-span-2">
                    <p className="text-sm font-semibold text-forest-950">{field.label}</p>
                    {field.help && <p className="mb-3 text-sm text-muted">{field.help}</p>}
                    {error && <p className="mb-2 text-sm text-danger">{error}</p>}
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {existing.map((img, i) => (
                            <li key={img.id} className="overflow-hidden rounded-xl border border-line bg-white">
                                <div className="relative aspect-[4/3] bg-cream-200">
                                    <img src={img.url} alt="" className="size-full object-cover" />
                                    {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-forest-900 px-2 py-0.5 text-xs font-semibold text-white">Main photo</span>}
                                </div>
                                <div className="space-y-2 p-2">
                                    <input
                                        aria-label={`Description for photo ${i + 1}`}
                                        placeholder="Describe the photo"
                                        value={img.alt ?? ''}
                                        onChange={(e) => setData('images_existing', existing.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                                        className={cn(controlClasses, 'min-h-10 px-3 py-2 text-sm')}
                                    />
                                    <div className="flex justify-between">
                                        <div className="flex">
                                            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-cream disabled:opacity-30" aria-label="Move earlier">
                                                <ArrowUp className="size-4" aria-hidden />
                                            </button>
                                            <button type="button" disabled={i === existing.length - 1} onClick={() => move(i, 1)} className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-cream disabled:opacity-30" aria-label="Move later">
                                                <ArrowDown className="size-4" aria-hidden />
                                            </button>
                                        </div>
                                        <button type="button" onClick={() => setData('images_existing', existing.filter((_, j) => j !== i))} className="inline-flex size-10 items-center justify-center rounded-lg text-danger hover:bg-danger-50" aria-label="Remove photo">
                                            <Trash2 className="size-4" aria-hidden />
                                        </button>
                                    </div>
                                </div>
                            </li>
                        ))}
                        {added.map((file, i) => (
                            <li key={`${file.name}-${i}`} className="overflow-hidden rounded-xl border-2 border-dashed border-gold-300 bg-white">
                                <div className="flex aspect-[4/3] items-center justify-center bg-cream-200">
                                    <FilePreview file={file} />
                                </div>
                                <div className="flex items-center justify-between gap-2 p-2">
                                    <span className="truncate text-xs text-muted">New: {file.name}</span>
                                    <button type="button" onClick={() => setData('images_new', added.filter((_, j) => j !== i))} className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-danger hover:bg-danger-50" aria-label="Remove new photo">
                                        <X className="size-4" aria-hidden />
                                    </button>
                                </div>
                            </li>
                        ))}
                        <li>
                            <label className="flex aspect-[4/3] h-full min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-forest-200 bg-white text-sm font-semibold text-forest-700 hover:bg-forest-50 focus-within:ring-3 focus-within:ring-gold-300">
                                <ImagePlus className="size-7" aria-hidden />
                                Add photos
                                <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => setData('images_new', [...added, ...Array.from(e.target.files ?? [])])} />
                            </label>
                        </li>
                    </ul>
                </div>
            );
        }

        case 'attachments': {
            const existing = (data.attachments_existing as { path: string; label: string; url: string | null }[]) ?? [];
            const added = (data.attachments_new as File[]) ?? [];
            return (
                <div className="sm:col-span-2">
                    <p className="text-sm font-semibold text-forest-950">{field.label}</p>
                    {field.help && <p className="mb-3 text-sm text-muted">{field.help}</p>}
                    {error && <p className="mb-2 text-sm text-danger">{error}</p>}
                    <ul className="space-y-2">
                        {existing.map((f, i) => (
                            <li key={f.path} className="flex items-center gap-2 rounded-xl border border-line bg-white p-2">
                                <FileText className="ml-1 size-5 shrink-0 text-forest-600" aria-hidden />
                                <input
                                    aria-label="Download label"
                                    value={f.label}
                                    onChange={(e) => setData('attachments_existing', existing.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                                    className={cn(controlClasses, 'min-h-10 flex-1 px-3 py-2 text-sm')}
                                />
                                {f.url && (
                                    <a href={f.url} target="_blank" rel="noopener" className="hidden text-sm font-semibold text-forest-700 underline sm:inline">
                                        Open
                                    </a>
                                )}
                                <button type="button" onClick={() => setData('attachments_existing', existing.filter((_, j) => j !== i))} className="inline-flex size-10 items-center justify-center rounded-lg text-danger hover:bg-danger-50" aria-label={`Remove ${f.label}`}>
                                    <Trash2 className="size-4" aria-hidden />
                                </button>
                            </li>
                        ))}
                        {added.map((file, i) => (
                            <li key={`${file.name}-${i}`} className="flex items-center gap-2 rounded-xl border-2 border-dashed border-gold-300 bg-white p-3 text-sm">
                                <Upload className="size-4 text-gold-700" aria-hidden />
                                <span className="flex-1 truncate">New: {file.name}</span>
                                <button type="button" onClick={() => setData('attachments_new', added.filter((_, j) => j !== i))} className="inline-flex size-9 items-center justify-center rounded-lg text-danger hover:bg-danger-50" aria-label="Remove">
                                    <X className="size-4" aria-hidden />
                                </button>
                            </li>
                        ))}
                    </ul>
                    <label className="mt-2 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold hover:bg-cream focus-within:ring-3 focus-within:ring-gold-300">
                        <Plus className="size-4" aria-hidden /> Add files
                        <input type="file" multiple accept=".pdf,image/*" className="sr-only" onChange={(e) => setData('attachments_new', [...added, ...Array.from(e.target.files ?? [])])} />
                    </label>
                </div>
            );
        }

        default: {
            const type = field.type === 'datetime' ? 'datetime-local' : ['email', 'url', 'number', 'date', 'password'].includes(field.type) ? field.type : 'text';
            return (
                <Field {...common}>
                    {(a) => (
                        <Input
                            {...a}
                            type={type}
                            maxLength={field.maxLength}
                            placeholder={field.placeholder}
                            autoComplete={type === 'password' ? 'new-password' : undefined}
                            value={(value as string | number | null) ?? ''}
                            onChange={(e) => setData(field.name, e.target.value)}
                        />
                    )}
                </Field>
            );
        }
    }
}
