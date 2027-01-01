import { Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, Send } from 'lucide-react';
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { Controller, type UseFormReturn, useForm } from 'react-hook-form';
import { Button } from '@/Components/ui/Button';
import { ChipGroup } from '@/Components/ui/Chips';
import { Field, Input, Select, Textarea } from '@/Components/ui/Form';
import { FullSheet } from '@/Components/ui/FullSheet';
import { useSite } from '@/Hooks/useShared';
import type { EnquiryFlash, SharedProps } from '@/Types';
import { cn } from '@/Utils';

export type EnquiryType = 'product' | 'quote' | 'callback' | 'contact';

export interface ProductGroup {
    label: string;
    options: { id: number; name: string }[];
}

// Keep in sync with App\Http\Requests\Public\StoreEnquiryRequest.
const UNITS = ['MT', 'kg', 'tons', 'containers', 'bags', 'cartons', 'pieces'];
const TIMEFRAMES = ['Immediately', 'Within 1 month', '1–3 months', '3–6 months', 'Just researching'];
const TIMES = [
    { value: 'Morning (9am–12pm)', label: 'Morning' },
    { value: 'Afternoon (12pm–4pm)', label: 'Afternoon' },
    { value: 'Evening (4pm–6pm)', label: 'Evening' },
];
const MESSAGE_MAX = 3000;
const OTHER = '__other';

interface Values {
    type: EnquiryType;
    name: string;
    email: string;
    phone: string;
    company: string;
    product_id: number | null;
    product_name: string;
    quantity: string;
    unit: string;
    destination: string;
    timeframe: string;
    preferred_date: string;
    preferred_time: string;
    message: string;
    website: string;
}

const copy: Record<EnquiryType, { title: string; button: string; messageLabel: string; messagePlaceholder: string }> = {
    product: { title: 'Send an enquiry', button: 'Send enquiry', messageLabel: 'Anything else?', messagePlaceholder: 'Grade, packaging or any questions' },
    quote: { title: 'Request a quote', button: 'Send quote request', messageLabel: 'Anything else?', messagePlaceholder: 'Specifications, packaging, payment or shipping terms' },
    callback: { title: 'Request a callback', button: 'Request callback', messageLabel: 'What would you like to discuss?', messagePlaceholder: 'A few words help us prepare' },
    contact: { title: 'Send a message', button: 'Send message', messageLabel: 'Your message', messagePlaceholder: 'Tell us what you are looking for' },
};

/** Fields on each step of the mobile sheet. Single-step forms have one entry. */
const STEPS: Record<EnquiryType, { title: string; fields: (keyof Values)[] }[]> = {
    quote: [
        { title: 'What you need', fields: ['product_name', 'quantity', 'unit', 'timeframe', 'destination'] },
        { title: 'Your details', fields: ['name', 'email', 'phone', 'company', 'message'] },
    ],
    product: [
        { title: 'What you need', fields: ['quantity', 'unit', 'timeframe', 'destination'] },
        { title: 'Your details', fields: ['name', 'email', 'phone', 'company', 'message'] },
    ],
    callback: [{ title: 'Your details', fields: ['name', 'phone', 'email', 'preferred_date', 'preferred_time', 'message'] }],
    contact: [{ title: 'Your details', fields: ['name', 'email', 'phone', 'message'] }],
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/;
const PHONE_CHARS = /^\+?[0-9\s().-]+$/;

const validateName = (v: string) => {
    const name = v.trim();
    if (!name) return 'Please enter your name.';
    return (name.length >= 2 && /\p{L}/u.test(name)) || 'Please enter your full name.';
};

const validateEmail = (v: string) => {
    const email = v.trim();
    if (!email) return 'Please enter your email address.';
    return EMAIL.test(email) || 'Please enter a valid email address, e.g. name@company.com.';
};

const validatePhone = (required: boolean) => (v: string) => {
    const phone = v.trim();
    if (!phone) return required ? 'Please enter a phone number so we can call you back.' : true;
    const digits = phone.replace(/\D/g, '').length;
    return (PHONE_CHARS.test(phone) && digits >= 7 && digits <= 15) || 'Please enter a valid phone number, including the country code.';
};

function today(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface Props {
    type: EnquiryType;
    /** Fixed product (product page, or a quote started from a product). */
    product?: { id: number; name: string } | null;
    /** Catalogue for the product dropdown on quote forms. */
    productGroups?: ProductGroup[];
    className?: string;
    idPrefix?: string;
}

/** The form laid out on the page, for desktops. */
export function EnquiryForm(props: Props) {
    return <EnquiryCore {...props} variant="inline" />;
}

/** The same form in a full-height bottom sheet, for phones and tablets. */
export function EnquirySheet(props: Props & { open: boolean; onClose: () => void }) {
    return <EnquiryCore {...props} variant="sheet" />;
}

/**
 * Product enquiry, quotation, callback and contact form.
 *
 * Fields are checked when the visitor leaves them, then again as they correct them. The
 * server (StoreEnquiryRequest) applies the same rules and its messages land on the same
 * fields. In the sheet, longer forms are split into two short steps with the action
 * button always on screen.
 */
function EnquiryCore({
    type,
    product,
    productGroups = [],
    className,
    idPrefix = 'enq',
    variant,
    open = false,
    onClose,
}: Props & { variant: 'inline' | 'sheet'; open?: boolean; onClose?: () => void }) {
    const site = useSite();
    const formRef = useRef<HTMLFormElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const doneRef = useRef<HTMLDivElement>(null);
    const [done, setDone] = useState<EnquiryFlash | null>(null);
    const [serverError, setServerError] = useState<string | null>(null);
    const [step, setStep] = useState(0);
    const form = useForm<Values>({
        mode: 'onTouched',
        reValidateMode: 'onChange',
        shouldFocusError: false, // focusFirstError works in page order, including custom controls
        defaultValues: {
            type,
            name: '',
            email: '',
            phone: '',
            company: '',
            product_id: product?.id ?? null,
            product_name: product?.name ?? '',
            quantity: '',
            unit: 'MT',
            destination: '',
            timeframe: '',
            preferred_date: '',
            preferred_time: '',
            message: '',
            website: '',
        },
    });
    const {
        register,
        handleSubmit,
        setError,
        reset,
        trigger,
        formState: { errors, isSubmitting, submitCount },
    } = form;

    const text = copy[type];
    const steps = STEPS[type];
    const sheet = variant === 'sheet';
    const lastStep = sheet ? steps.length - 1 : 0;
    const errorCount = Object.keys(errors).length;

    useEffect(() => {
        if (done && !sheet) doneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, [done, sheet]);

    const focusFirstError = () => {
        window.setTimeout(() => {
            const el = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]:not([hidden] *)');
            const target = el?.matches('fieldset') ? el.querySelector<HTMLElement>('input') : el;
            if (!target) return;
            target.focus({ preventScroll: true });
            (el ?? target).scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 60);
    };

    const goTo = (next: number) => {
        setStep(next);
        bodyRef.current?.scrollTo({ top: 0 });
    };

    const submit = (values: Values) =>
        new Promise<void>((resolve) => {
            setServerError(null);
            const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])) as unknown as Values;
            router.post(
                '/enquiries',
                { ...trimmed, type, source_url: window.location.href, unit: trimmed.quantity ? trimmed.unit : '' } as never,
                {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: (page) => {
                        const flash = (page.props as unknown as SharedProps).flash?.enquiry ?? { reference: null, type };
                        reset();
                        setStep(0);
                        setDone(flash);
                    },
                    onError: (errs) => {
                        Object.entries(errs).forEach(([key, message]) => setError(key as keyof Values, { type: 'server', message }));
                        if (errs.type || errs.source_url || errs.consent) setServerError('Something went wrong. Please try again.');
                        if (sheet) {
                            const first = steps.findIndex((s) => s.fields.some((f) => f in errs));
                            if (first >= 0) setStep(first);
                        }
                        focusFirstError();
                    },
                    onFinish: () => resolve(),
                },
            );
        }).catch(() => setServerError('We could not send your request. Please check your connection and try again.'));

    const onSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (step < lastStep) {
            // "Continue" (or the keyboard's Go key) only checks the current step.
            if (await trigger(steps[step].fields)) goTo(step + 1);
            else focusFirstError();
            return;
        }
        await handleSubmit(submit, focusFirstError)(e);
    };

    const closeSheet = () => {
        onClose?.();
        if (done) setDone(null);
    };

    /* ---------- Success ---------- */

    const success = done && (
        <div ref={doneRef} className={cn('text-center', !sheet && 'scroll-mt-28 rounded-[var(--radius-card)] border border-forest-200 bg-forest-50 p-6', className)} role="status" aria-live="polite">
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-forest-100">
                <CircleCheck className="size-9 text-forest-700" aria-hidden />
            </span>
            <h3 className="mt-4 text-xl font-bold">Thank you, we have your request</h3>
            <p className="mt-2 text-muted">{type === 'callback' ? 'Our team will call you at your preferred time.' : 'Our sales team will reply within one to two business days.'}</p>
            {done.reference && (
                <p className="mt-4 inline-block rounded-xl bg-white px-4 py-2 text-sm">
                    Your reference: <strong className="font-mono text-forest-900">{done.reference}</strong>
                </p>
            )}
            {!sheet && (
                <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                    <Button variant="secondary" onClick={() => setDone(null)}>
                        Send another request
                    </Button>
                    <Link href="/products" className="inline-flex min-h-12 items-center justify-center px-4 font-semibold text-forest-700 underline-offset-2 hover:underline">
                        Browse products
                    </Link>
                </div>
            )}
        </div>
    );

    /* ---------- Fields ---------- */

    const sections: { title: string; content: ReactNode }[] = steps.map((s, i) => ({
        title: s.title,
        content: <FormFields form={form} type={type} product={product} productGroups={productGroups} sheet={sheet} text={text} only={i} />,
    }));

    const alert = (serverError || (submitCount > 0 && errorCount > 0)) && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {serverError ?? (errorCount === 1 ? 'Please check the highlighted field.' : `Please check the ${errorCount} highlighted fields.`)}
        </p>
    );

    const consent = (
        <p className="text-center text-xs leading-relaxed text-muted">
            By sending, you agree that SANDARA Aung Co., Limited may contact you about this request.
            {!site.nav.hidden.includes('/privacy-policy') && (
                <>
                    {' '}
                    <Link href="/privacy-policy" className="font-semibold text-forest-700 underline">
                        Privacy policy
                    </Link>
                </>
            )}
        </p>
    );

    const honeypot = (
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor={`${idPrefix}-${variant}-website`}>Website</label>
            <input id={`${idPrefix}-${variant}-website`} type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </div>
    );

    /* ---------- Inline (desktop) ---------- */

    if (!sheet) {
        if (success) return success;
        return (
            <form ref={formRef} onSubmit={onSubmit} noValidate className={cn('space-y-6', className)} aria-label={text.title}>
                {sections.map((s) => (
                    <section key={s.title} className="space-y-4" aria-label={s.title}>
                        {sections.length > 1 && <h3 className="text-sm font-bold uppercase tracking-wider text-gold-700">{s.title}</h3>}
                        {s.content}
                    </section>
                ))}
                {honeypot}
                {alert}
                <div className="space-y-3">
                    <Button type="submit" variant="primary" size="lg" full loading={isSubmitting} icon={<Send className="size-5" aria-hidden />}>
                        {isSubmitting ? 'Sending…' : text.button}
                    </Button>
                    {consent}
                </div>
            </form>
        );
    }

    /* ---------- Sheet (phones and tablets) ---------- */

    const progress = steps.length > 1 && !done && (
        <div className="px-5 pb-3">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span className="text-forest-900">{steps[step].title}</span>
                <span className="text-muted">
                    Step {step + 1} of {steps.length}
                </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5" aria-hidden>
                {steps.map((s, i) => (
                    <span key={s.title} className={cn('h-1.5 rounded-full transition-colors', i <= step ? 'bg-forest-700' : 'bg-line')} />
                ))}
            </div>
        </div>
    );

    return (
        <FullSheet open={open} onClose={closeSheet} title={text.title} subtitle={product ? product.name : undefined} header={progress}>
            {done ? (
                <>
                    <div className="flex flex-1 items-center overflow-y-auto px-5 py-8">
                        <div className="w-full">{success}</div>
                    </div>
                    <div className="shrink-0 border-t border-line bg-white px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                        <Button full size="lg" onClick={closeSheet}>
                            Done
                        </Button>
                    </div>
                </>
            ) : (
                <form ref={formRef} onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col" aria-label={text.title}>
                    <div
                        ref={bodyRef}
                        className="flex-1 overflow-y-auto overscroll-contain px-5 py-5"
                        onFocus={(e) => {
                            // Keep the field being typed in clear of the keyboard and the action bar.
                            const el = e.target as HTMLElement;
                            if (el.matches('input:not([type=radio]), textarea, select')) window.setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
                        }}
                    >
                        {sections.map((s, i) => (
                            <div key={s.title} hidden={i !== step} className="space-y-5">
                                {s.content}
                            </div>
                        ))}
                        {honeypot}
                    </div>
                    <div className="shrink-0 space-y-2.5 border-t border-line bg-white px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] typing:py-2">
                        {alert}
                        <div className="flex gap-2">
                            {step > 0 && (
                                <Button type="button" variant="secondary" size="lg" className="w-14 shrink-0 px-0" onClick={() => goTo(step - 1)} aria-label="Back">
                                    <ArrowLeft className="size-5" aria-hidden />
                                </Button>
                            )}
                            {step < lastStep ? (
                                <Button type="submit" size="lg" full>
                                    Continue <ArrowRight className="size-5" aria-hidden />
                                </Button>
                            ) : (
                                <Button type="submit" size="lg" full loading={isSubmitting} icon={<Send className="size-5" aria-hidden />}>
                                    {isSubmitting ? 'Sending…' : text.button}
                                </Button>
                            )}
                        </div>
                        {step === lastStep && <div className="typing:hidden">{consent}</div>}
                    </div>
                </form>
            )}
        </FullSheet>
    );
}

/* ---------- Field groups ---------- */

interface FieldsProps {
    form: UseFormReturn<Values>;
    type: EnquiryType;
    product?: { id: number; name: string } | null;
    productGroups: ProductGroup[];
    sheet: boolean;
    text: (typeof copy)[EnquiryType];
    /** Which step to render; all steps when omitted. */
    only?: number;
}

function FormFields({ form, type, product, productGroups, sheet, text, only }: FieldsProps) {
    const site = useSite();
    const {
        register,
        control,
        setValue,
        watch,
        formState: { errors },
    } = form;
    const err = (name: keyof Values) => errors[name]?.message;
    const messageLength = watch('message')?.length ?? 0;
    const trade = type === 'quote' || type === 'product';
    const show = (i: number) => only === undefined || only === i;

    const need = trade && (
        <>
            {type === 'product' && product && !sheet && (
                <p className="rounded-xl bg-forest-50 px-4 py-3 text-sm">
                    Enquiring about <strong className="text-forest-900">{product.name}</strong>
                </p>
            )}
            {type === 'quote' && (
                <Controller
                    control={control}
                    name="product_name"
                    rules={{ validate: (v) => (v.trim() ? true : 'Please choose or type the product you need.') }}
                    render={({ field }) => (
                        <ProductSelect
                            groups={productGroups}
                            productId={watch('product_id')}
                            name={field.value}
                            error={err('product_name') || err('product_id')}
                            onBlur={field.onBlur}
                            onChange={(id, name) => {
                                setValue('product_id', id);
                                field.onChange(name);
                            }}
                        />
                    )}
                />
            )}
            <Field label="Quantity" markOptional error={err('quantity')}>
                {(a) => (
                    <Input
                        {...a}
                        inputMode="decimal"
                        enterKeyHint="next"
                        maxLength={64}
                        placeholder="e.g. 20"
                        {...register('quantity', { validate: (v) => !v.trim() || /\d/.test(v) || 'Please enter a quantity as a number, e.g. 20.' })}
                    />
                )}
            </Field>
            <Controller
                control={control}
                name="unit"
                render={({ field }) => <ChipGroup label="Unit" layout="scroll" options={UNITS.map((u) => ({ value: u, label: u }))} value={field.value} onChange={field.onChange} error={err('unit')} />}
            />
            <Controller
                control={control}
                name="timeframe"
                render={({ field }) => (
                    <ChipGroup label="When do you need it?" optional options={TIMEFRAMES.map((t) => ({ value: t, label: t }))} value={field.value} onChange={field.onChange} error={err('timeframe')} />
                )}
            />
            <Field label="Destination port or city" markOptional error={err('destination')}>
                {(a) => <Input {...a} enterKeyHint="next" autoCapitalize="words" maxLength={190} placeholder="e.g. Chittagong, Bangladesh" {...register('destination')} />}
            </Field>
        </>
    );

    const name = (
        <Field label="Your name" required markOptional error={err('name')}>
            {(a) => <Input {...a} autoComplete="name" autoCapitalize="words" enterKeyHint="next" maxLength={120} {...register('name', { validate: validateName })} />}
        </Field>
    );
    const email = (
        <Field label="Email" required markOptional error={err('email')}>
            {(a) => (
                <Input
                    {...a}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    maxLength={190}
                    placeholder="name@company.com"
                    {...register('email', { validate: validateEmail })}
                />
            )}
        </Field>
    );
    const phone = (
        <Field label="Phone / WhatsApp" required={type === 'callback'} markOptional error={err('phone')} hint="With country code, e.g. +852 9123 4567">
            {(a) => <Input {...a} type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" maxLength={40} {...register('phone', { validate: validatePhone(type === 'callback') })} />}
        </Field>
    );
    const company = trade && (
        <Field label="Company" markOptional error={err('company')}>
            {(a) => <Input {...a} autoComplete="organization" autoCapitalize="words" enterKeyHint="next" maxLength={190} {...register('company')} />}
        </Field>
    );
    const callbackWhen = type === 'callback' && (
        <>
            <Field label="Preferred day" markOptional error={err('preferred_date')}>
                {(a) => <Input {...a} type="date" min={today()} {...register('preferred_date', { validate: (v) => !v || v >= today() || 'Please choose today or a future date.' })} />}
            </Field>
            <Controller
                control={control}
                name="preferred_time"
                render={({ field }) => (
                    <ChipGroup
                        label="Preferred time"
                        optional
                        hint={`Hong Kong time (${site.location.utcOffset}). We call worldwide.`}
                        options={TIMES}
                        value={field.value}
                        onChange={field.onChange}
                        error={err('preferred_time')}
                    />
                )}
            />
        </>
    );
    const message = (
        <Field
            label={text.messageLabel}
            required={type === 'contact'}
            markOptional
            error={err('message')}
            hint={messageLength > MESSAGE_MAX - 500 ? `${MESSAGE_MAX - messageLength} characters left` : undefined}
        >
            {(a) => (
                <Textarea
                    {...a}
                    rows={type === 'contact' ? 4 : 3}
                    maxLength={MESSAGE_MAX}
                    placeholder={text.messagePlaceholder}
                    {...register('message', {
                        validate: (v) => {
                            const msg = v.trim();
                            if (type === 'contact' && !msg) return 'Please tell us how we can help.';
                            if (type === 'contact' && msg.length < 10) return 'Please add a little more detail (at least 10 characters).';
                            return msg.length <= MESSAGE_MAX || 'Please keep your message under 3,000 characters.';
                        },
                    })}
                />
            )}
        </Field>
    );

    const grid = sheet ? 'space-y-5' : 'grid gap-4 sm:grid-cols-2';
    const details =
        type === 'callback' ? (
            <>
                <div className={grid}>
                    {name}
                    {phone}
                    {email}
                </div>
                <div className={grid}>{callbackWhen}</div>
                {message}
            </>
        ) : (
            <>
                <div className={grid}>
                    {name}
                    {email}
                    {phone}
                    {company}
                </div>
                {message}
            </>
        );

    if (!trade) return show(0) ? details : null;
    return (
        <>
            {show(0) && need}
            {show(1) && details}
        </>
    );
}

/* ---------- Product dropdown ---------- */

interface ProductSelectProps {
    groups: ProductGroup[];
    productId: number | null;
    name: string;
    error?: string;
    onChange: (id: number | null, name: string) => void;
    onBlur: () => void;
}

/**
 * Every catalogue product in a native dropdown, grouped by category: on phones it opens the
 * system picker. "Other product" switches to a text box for anything not listed.
 */
function ProductSelect({ groups, productId, name, error, onChange, onBlur }: ProductSelectProps) {
    const [other, setOther] = useState(() => groups.length === 0 || (Boolean(name) && !productId));
    const otherInput = useRef<HTMLInputElement>(null);
    const options = groups.flatMap((g) => g.options);

    return (
        <div className="space-y-2">
            {groups.length > 0 && (
                <Field label="Product" required markOptional error={other ? null : error}>
                    {(a) => (
                        <Select
                            {...a}
                            value={other ? OTHER : (productId ?? '')}
                            onBlur={onBlur}
                            onChange={(e) => {
                                const v = e.target.value;
                                if (v === OTHER) {
                                    setOther(true);
                                    onChange(null, '');
                                    window.setTimeout(() => otherInput.current?.focus(), 50);
                                    return;
                                }
                                setOther(false);
                                const chosen = options.find((o) => String(o.id) === v);
                                onChange(chosen?.id ?? null, chosen?.name ?? '');
                            }}
                        >
                            <option value="">Choose a product</option>
                            {groups.map((g) => (
                                <optgroup key={g.label} label={g.label}>
                                    {g.options.map((o) => (
                                        <option key={o.id} value={o.id}>
                                            {o.name}
                                        </option>
                                    ))}
                                </optgroup>
                            ))}
                            <option value={OTHER}>Other product (not listed)</option>
                        </Select>
                    )}
                </Field>
            )}
            {other && (
                <Field label={groups.length ? 'Product name' : 'Product'} required markOptional error={error}>
                    {(a) => (
                        <Input
                            {...a}
                            ref={otherInput}
                            value={name}
                            maxLength={190}
                            enterKeyHint="next"
                            placeholder="Type the product you need"
                            onBlur={onBlur}
                            onChange={(e) => onChange(null, e.target.value)}
                        />
                    )}
                </Field>
            )}
        </div>
    );
}
