import { Link, router } from '@inertiajs/react';
import { ChevronDown, CircleAlert, CircleCheck, Send } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/Components/ui/Button';
import { Field, Input, Select, Textarea } from '@/Components/ui/Form';
import { useSite } from '@/Hooks/useShared';
import type { EnquiryFlash, SharedProps } from '@/Types';
import { cn } from '@/Utils';
import { ProductPicker } from './ProductPicker';

export type EnquiryType = 'product' | 'quote' | 'callback' | 'contact';

// Keep in sync with App\Http\Requests\Public\StoreEnquiryRequest.
const UNITS = ['kg', 'MT', 'tons', 'bags', 'cartons', 'containers', 'pieces'];
const TIMEFRAMES = ['Immediately', 'Within 1 month', '1–3 months', '3–6 months', 'Just researching'];
const TIMES = ['Morning (9am–12pm)', 'Afternoon (12pm–4pm)', 'Evening (4pm–6pm)'];
const MESSAGE_MAX = 3000;

interface Values {
    type: EnquiryType;
    name: string;
    email: string;
    phone: string;
    company: string;
    country: string;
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

interface Props {
    type: EnquiryType;
    product?: { id: number; name: string } | null;
    submitLabel?: string;
    className?: string;
    idPrefix?: string;
}

const copy: Record<EnquiryType, { button: string; messageLabel: string; messagePlaceholder: string }> = {
    product: { button: 'Send enquiry', messageLabel: 'Your requirements', messagePlaceholder: 'Grade, packaging, destination port or any questions' },
    quote: { button: 'Request quotation', messageLabel: 'Anything else?', messagePlaceholder: 'Specifications, packaging, labelling, payment or shipping terms' },
    callback: { button: 'Request a callback', messageLabel: 'What would you like to discuss?', messagePlaceholder: 'A few words help us prepare' },
    contact: { button: 'Send message', messageLabel: 'Your message', messagePlaceholder: 'Tell us what you are looking for' },
};

/** Fields tucked under "More details" for each form, so the first view stays short. */
const extraFields: Record<EnquiryType, (keyof Values)[]> = {
    product: ['country', 'timeframe'],
    quote: ['destination', 'country', 'timeframe'],
    callback: [],
    contact: ['company', 'country'],
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/;
const PHONE_CHARS = /^\+?[0-9\s().-]+$/;

const validateName = (v: string) => {
    const name = v.trim();
    if (!name) return 'Please enter your name.';
    if (name.length < 2 || !/\p{L}/u.test(name)) return 'Please enter your full name.';
    return true;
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

/**
 * Product enquiry, quotation, callback and contact form.
 *
 * Kept short on purpose: only what sales needs to reply is shown, and optional trade
 * details sit under "More details". A field is checked when the visitor leaves it, then
 * again as they correct it. The server (StoreEnquiryRequest) applies the same rules and
 * its messages land on the same fields. After a failed submit the first problem is focused.
 */
export function EnquiryForm({ type, product, submitLabel, className, idPrefix = 'enq' }: Props) {
    const site = useSite();
    const formRef = useRef<HTMLFormElement>(null);
    const doneRef = useRef<HTMLDivElement>(null);
    const moreId = useId();
    const [done, setDone] = useState<EnquiryFlash | null>(null);
    const [serverError, setServerError] = useState<string | null>(null);
    const [showMore, setShowMore] = useState(false);
    const {
        register,
        handleSubmit,
        control,
        setError,
        reset,
        watch,
        formState: { errors, isSubmitting, submitCount },
    } = useForm<Values>({
        mode: 'onTouched',
        reValidateMode: 'onChange',
        shouldFocusError: false, // done by focusFirstError, in page order, including the product picker
        defaultValues: {
            type,
            name: '',
            email: '',
            phone: '',
            company: '',
            country: '',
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

    const extras = extraFields[type];
    const extraHasError = extras.some((f) => errors[f]);
    const errorCount = Object.keys(errors).length;
    const messageLength = watch('message')?.length ?? 0;

    // Open "More details" if a problem is hiding inside it.
    useEffect(() => {
        if (extraHasError) setShowMore(true);
    }, [extraHasError]);

    useEffect(() => {
        if (done) doneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, [done]);

    const focusFirstError = () => {
        window.setTimeout(() => {
            const el = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
            if (!el) return;
            el.focus({ preventScroll: true });
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
    };

    const onSubmit = (values: Values) =>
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
                        setShowMore(false);
                        setDone(flash);
                    },
                    onError: (errs) => {
                        Object.entries(errs).forEach(([key, message]) => setError(key as keyof Values, { type: 'server', message }));
                        if (errs.type || errs.source_url || errs.consent) setServerError('Something went wrong. Please try again.');
                        focusFirstError();
                    },
                    onFinish: () => resolve(),
                },
            );
        }).catch(() => setServerError('We could not send your request. Please check your connection and try again.'));

    if (done) {
        return (
            <div ref={doneRef} className={cn('scroll-mt-28 rounded-[var(--radius-card)] border border-forest-200 bg-forest-50 p-6 text-center', className)} role="status" aria-live="polite">
                <CircleCheck className="mx-auto size-12 text-forest-600" aria-hidden />
                <h3 className="mt-3 text-xl font-bold">Thank you, we have your request</h3>
                <p className="mt-2 text-muted">
                    {type === 'callback' ? 'Our team will call you at your preferred time.' : 'Our sales team will reply within one to two business days.'}
                </p>
                {done.reference && (
                    <p className="mt-4 inline-block rounded-xl bg-white px-4 py-2 text-sm">
                        Your reference: <strong className="font-mono text-forest-900">{done.reference}</strong>
                    </p>
                )}
                <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                    <Button variant="secondary" onClick={() => setDone(null)}>
                        Send another request
                    </Button>
                    <Link href="/products" className="inline-flex min-h-12 items-center justify-center px-4 font-semibold text-forest-700 underline-offset-2 hover:underline">
                        Browse products
                    </Link>
                </div>
            </div>
        );
    }

    const text = copy[type];
    const err = (name: keyof Values) => errors[name]?.message;
    const needsProduct = (type === 'quote' || type === 'product') && !product;
    const showQuantity = type === 'quote' || type === 'product';
    const privacyVisible = !site.nav.hidden.includes('/privacy-policy');

    const nameField = (
        <Field label="Your name" required markOptional error={err('name')}>
            {(a) => <Input {...a} autoComplete="name" autoCapitalize="words" enterKeyHint="next" maxLength={120} {...register('name', { validate: validateName })} />}
        </Field>
    );
    const emailField = (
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
    const phoneField = (
        <Field label="Phone / WhatsApp" required={type === 'callback'} markOptional error={err('phone')} hint="With country code, e.g. +852 9123 4567">
            {(a) => <Input {...a} type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" maxLength={40} {...register('phone', { validate: validatePhone(type === 'callback') })} />}
        </Field>
    );
    const companyField = (
        <Field label="Company" markOptional error={err('company')}>
            {(a) => <Input {...a} autoComplete="organization" autoCapitalize="words" enterKeyHint="next" maxLength={190} {...register('company')} />}
        </Field>
    );

    return (
        <form ref={formRef} onSubmit={handleSubmit(onSubmit, focusFirstError)} noValidate className={cn('space-y-4', className)} aria-label={text.button}>
            {product && (
                <p className="rounded-xl bg-forest-50 px-4 py-3 text-sm">
                    Enquiring about <strong className="text-forest-900">{product.name}</strong>
                </p>
            )}

            {needsProduct && (
                <Field label="Product you need" required markOptional error={err('product_name') || err('product_id')} hint="Pick from the list or type any product.">
                    {(a) => (
                        <Controller
                            control={control}
                            name="product_name"
                            rules={{ validate: (v) => (v.trim() ? true : 'Please tell us which product you need.') }}
                            render={({ field }) => (
                                <Controller
                                    control={control}
                                    name="product_id"
                                    render={({ field: idField }) => (
                                        <ProductPicker
                                            id={a.id}
                                            value={field.value}
                                            productId={idField.value}
                                            invalid={a['aria-invalid']}
                                            describedBy={a['aria-describedby']}
                                            onBlur={field.onBlur}
                                            onChange={(name, id) => {
                                                field.onChange(name);
                                                idField.onChange(id);
                                            }}
                                        />
                                    )}
                                />
                            )}
                        />
                    )}
                </Field>
            )}

            {showQuantity && (
                <div className="grid grid-cols-[1fr_8rem] gap-2">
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
                    <Field label="Unit" error={err('unit')}>
                        {(a) => (
                            <Select {...a} {...register('unit')}>
                                {UNITS.map((u) => (
                                    <option key={u}>{u}</option>
                                ))}
                            </Select>
                        )}
                    </Field>
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                {nameField}
                {type === 'callback' ? phoneField : emailField}
                {type === 'callback' ? emailField : phoneField}
                {(type === 'quote' || type === 'product') && companyField}
            </div>

            {type === 'callback' && (
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Day" markOptional error={err('preferred_date')}>
                        {(a) => (
                            <Input
                                {...a}
                                type="date"
                                min={today()}
                                {...register('preferred_date', { validate: (v) => !v || v >= today() || 'Please choose today or a future date.' })}
                            />
                        )}
                    </Field>
                    <Field label="Time" markOptional error={err('preferred_time')}>
                        {(a) => (
                            <Select {...a} {...register('preferred_time')}>
                                <option value="">Any time</option>
                                {TIMES.map((t) => (
                                    <option key={t}>{t}</option>
                                ))}
                            </Select>
                        )}
                    </Field>
                </div>
            )}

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
                        rows={3}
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

            {extras.length > 0 && (
                <div className="rounded-xl border border-line">
                    <button
                        type="button"
                        className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left text-sm font-semibold text-forest-800"
                        aria-expanded={showMore}
                        aria-controls={moreId}
                        onClick={() => setShowMore((v) => !v)}
                    >
                        <span>
                            More details <span className="font-normal text-muted">(optional)</span>
                        </span>
                        <ChevronDown className={cn('size-5 shrink-0 transition-transform', showMore && 'rotate-180')} aria-hidden />
                    </button>
                    <div id={moreId} hidden={!showMore} className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
                        {extras.includes('company') && companyField}
                        {extras.includes('destination') && (
                            <Field label="Destination port or city" markOptional error={err('destination')}>
                                {(a) => <Input {...a} enterKeyHint="next" maxLength={190} placeholder="e.g. Chittagong, Bangladesh" {...register('destination')} />}
                            </Field>
                        )}
                        {extras.includes('country') && (
                            <Field label="Country" markOptional error={err('country')}>
                                {(a) => <Input {...a} autoComplete="country-name" autoCapitalize="words" enterKeyHint="next" maxLength={100} {...register('country')} />}
                            </Field>
                        )}
                        {extras.includes('timeframe') && (
                            <Field label="When do you need it?" markOptional error={err('timeframe')}>
                                {(a) => (
                                    <Select {...a} {...register('timeframe')}>
                                        <option value="">Select</option>
                                        {TIMEFRAMES.map((t) => (
                                            <option key={t}>{t}</option>
                                        ))}
                                    </Select>
                                )}
                            </Field>
                        )}
                    </div>
                </div>
            )}

            {/* Honeypot for spam bots: hidden from people and assistive technology. */}
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor={`${idPrefix}-website`}>Website</label>
                <input id={`${idPrefix}-website`} type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
            </div>

            {(serverError || (submitCount > 0 && errorCount > 0)) && (
                <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {serverError ?? (errorCount === 1 ? 'Please check the highlighted field.' : `Please check the ${errorCount} highlighted fields.`)}
                </p>
            )}

            <div className="space-y-3">
                <Button type="submit" variant="primary" size="lg" full loading={isSubmitting} icon={<Send className="size-5" aria-hidden />}>
                    {isSubmitting ? 'Sending…' : (submitLabel ?? text.button)}
                </Button>
                <p className="text-center text-xs leading-relaxed text-muted">
                    By sending, you agree that Sandara may contact you about this request.
                    {privacyVisible && (
                        <>
                            {' '}
                            <Link href="/privacy-policy" className="font-semibold text-forest-700 underline">
                                Privacy policy
                            </Link>
                        </>
                    )}
                </p>
            </div>
        </form>
    );
}
