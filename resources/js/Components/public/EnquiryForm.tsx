import { Link, router } from '@inertiajs/react';
import { CircleCheck, Send } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/Components/ui/Button';
import { Checkbox, Field, Input, Select, Textarea } from '@/Components/ui/Form';
import type { EnquiryFlash, SharedProps } from '@/Types';
import { cn } from '@/Utils';
import { ProductPicker } from './ProductPicker';

export type EnquiryType = 'product' | 'quote' | 'callback' | 'contact';

// Keep in sync with App\Http\Requests\Public\StoreEnquiryRequest.
const UNITS = ['kg', 'MT', 'tons', 'bags', 'cartons', 'containers', 'pieces'];
const TIMEFRAMES = ['Immediately', 'Within 1 month', '1–3 months', '3–6 months', 'Just researching'];
const TIMES = ['Morning (9am–12pm)', 'Afternoon (12pm–4pm)', 'Evening (4pm–6pm)', 'Any time'];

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
    consent: boolean;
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
    quote: { button: 'Request quotation', messageLabel: 'Additional details', messagePlaceholder: 'Specifications, packaging, labelling, payment or shipping terms' },
    callback: { button: 'Request a callback', messageLabel: 'What would you like to discuss?', messagePlaceholder: 'Optional' },
    contact: { button: 'Send message', messageLabel: 'How can we help?', messagePlaceholder: 'Tell us what you are looking for' },
};

function today(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Product enquiry, quotation, callback and contact form. Client-side checks give instant
 * feedback; the server (StoreEnquiryRequest) remains the source of truth and its errors
 * are mapped back onto the same fields.
 */
export function EnquiryForm({ type, product, submitLabel, className, idPrefix = 'enq' }: Props) {
    const [done, setDone] = useState<EnquiryFlash | null>(null);
    const [serverError, setServerError] = useState<string | null>(null);
    const {
        register,
        handleSubmit,
        control,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<Values>({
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
            consent: false,
            website: '',
        },
    });

    const onSubmit = (values: Values) =>
        new Promise<void>((resolve) => {
            setServerError(null);
            router.post(
                '/enquiries',
                { ...values, type, source_url: window.location.href, unit: values.quantity ? values.unit : '' } as never,
                {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: (page) => {
                        const flash = (page.props as unknown as SharedProps).flash?.enquiry ?? { reference: null, type };
                        setDone(flash);
                        reset();
                    },
                    onError: (errs) => {
                        Object.entries(errs).forEach(([key, message]) => setError(key as keyof Values, { type: 'server', message }));
                        if (errs.type || errs.source_url) setServerError('Something went wrong. Please try again.');
                    },
                    onFinish: () => resolve(),
                },
            );
        }).catch(() => setServerError('We could not send your request. Please check your connection and try again.'));

    if (done) {
        return (
            <div className={cn('rounded-[var(--radius-card)] border border-forest-200 bg-forest-50 p-6 text-center', className)} role="status" aria-live="polite">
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
    const showProductPicker = (type === 'quote' || type === 'product') && !product;
    const showTrade = type === 'quote' || type === 'product';

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className={cn('space-y-4', className)} aria-label={text.button}>
            {serverError && (
                <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
                    {serverError}
                </p>
            )}

            {product && (
                <p className="rounded-xl bg-forest-50 px-4 py-3 text-sm">
                    Enquiring about <strong className="text-forest-900">{product.name}</strong>
                </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" required error={err('name')}>
                    {(a) => <Input {...a} autoComplete="name" {...register('name', { required: 'Please enter your name.', minLength: { value: 2, message: 'Please enter your full name.' } })} />}
                </Field>
                <Field label="Company" error={err('company')}>
                    {(a) => <Input {...a} autoComplete="organization" {...register('company')} />}
                </Field>
                <Field label="Email" required error={err('email')}>
                    {(a) => (
                        <Input
                            {...a}
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            {...register('email', { required: 'Please enter your email address.', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Please enter a valid email address.' } })}
                        />
                    )}
                </Field>
                <Field label="Phone / WhatsApp" required={type === 'callback'} error={err('phone')} hint="Include your country code, e.g. +852">
                    {(a) => (
                        <Input
                            {...a}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            {...register('phone', {
                                required: type === 'callback' ? 'Please enter a phone number so we can call you back.' : false,
                                pattern: { value: /^[+0-9\s().-]{6,40}$/, message: 'Please enter a valid phone number.' },
                            })}
                        />
                    )}
                </Field>
                {type !== 'callback' && (
                    <Field label="Country" error={err('country')}>
                        {(a) => <Input {...a} autoComplete="country-name" {...register('country')} />}
                    </Field>
                )}
            </div>

            {showProductPicker && (
                <Field label="Product" error={err('product_name') || err('product_id')} hint="Choose from our catalogue or type any product you need.">
                    {(a) => (
                        <Controller
                            control={control}
                            name="product_name"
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

            {showTrade && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid grid-cols-[1fr_7.5rem] gap-2">
                        <Field label="Quantity" error={err('quantity')}>
                            {(a) => <Input {...a} inputMode="decimal" placeholder="e.g. 20" {...register('quantity')} />}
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
                    <Field label="When do you need it?" error={err('timeframe')}>
                        {(a) => (
                            <Select {...a} {...register('timeframe')}>
                                <option value="">Select</option>
                                {TIMEFRAMES.map((t) => (
                                    <option key={t}>{t}</option>
                                ))}
                            </Select>
                        )}
                    </Field>
                    {type === 'quote' && (
                        <Field label="Destination port or city" error={err('destination')} className="sm:col-span-2">
                            {(a) => <Input {...a} placeholder="e.g. Chittagong, Bangladesh" {...register('destination')} />}
                        </Field>
                    )}
                </div>
            )}

            {type === 'callback' && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Preferred date" error={err('preferred_date')}>
                        {(a) => <Input {...a} type="date" min={today()} {...register('preferred_date')} />}
                    </Field>
                    <Field label="Preferred time (include your time zone)" error={err('preferred_time')}>
                        {(a) => (
                            <Select {...a} {...register('preferred_time')}>
                                <option value="">Select</option>
                                {TIMES.map((t) => (
                                    <option key={t}>{t}</option>
                                ))}
                            </Select>
                        )}
                    </Field>
                </div>
            )}

            <Field label={text.messageLabel} required={type === 'contact'} error={err('message')}>
                {(a) => (
                    <Textarea
                        {...a}
                        rows={type === 'callback' ? 3 : 4}
                        placeholder={text.messagePlaceholder}
                        {...register('message', {
                            required: type === 'contact' ? 'Please tell us how we can help.' : false,
                            maxLength: { value: 3000, message: 'Please keep your message under 3,000 characters.' },
                        })}
                    />
                )}
            </Field>

            {/* Honeypot for spam bots: hidden from people and assistive technology. */}
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor={`${idPrefix}-website`}>Website</label>
                <input id={`${idPrefix}-website`} type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
            </div>

            <Checkbox
                label={
                    <>
                        I agree that Sandara may contact me about this request. See our{' '}
                        <Link href="/privacy-policy" className="font-semibold text-forest-700 underline">
                            privacy policy
                        </Link>
                        .
                    </>
                }
                error={err('consent')}
                {...register('consent', { required: 'Please agree to be contacted about your request.' })}
            />

            <Button type="submit" variant="primary" size="lg" full loading={isSubmitting} icon={<Send className="size-5" aria-hidden />}>
                {isSubmitting ? 'Sending…' : (submitLabel ?? text.button)}
            </Button>
        </form>
    );
}
