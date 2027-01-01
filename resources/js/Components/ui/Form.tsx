import { CircleAlert } from 'lucide-react';
import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, useId } from 'react';
import { cn } from '@/Utils';

export const controlClasses =
    'block w-full min-h-12 scroll-mt-28 scroll-mb-6 rounded-xl border border-line bg-white px-4 py-3 text-base text-ink placeholder:text-muted/70 transition-colors focus:border-forest-500 focus:outline-none focus:ring-3 focus:ring-forest-100 disabled:bg-cream-200 aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger-50';

interface FieldProps {
    label: ReactNode;
    error?: string | null;
    hint?: ReactNode;
    required?: boolean;
    /** Show "(optional)" after the label instead of marking required fields with an asterisk. */
    markOptional?: boolean;
    className?: string;
    children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string; required?: boolean }) => ReactNode;
}

/** Label + control + hint + error, wired up for screen readers. */
export function Field({ label, error, hint, required, markOptional, className, children }: FieldProps) {
    const id = useId();
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    return (
        <div className={cn('space-y-1.5', className)}>
            <label htmlFor={id} className="block text-sm font-semibold text-forest-950">
                {label}
                {required && !markOptional && (
                    <span className="ml-0.5 text-danger" aria-hidden>
                        *
                    </span>
                )}
                {markOptional && !required && <span className="ml-1 font-normal text-muted">(optional)</span>}
            </label>
            {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': [hintId, errorId].filter(Boolean).join(' ') || undefined, required })}
            {hint && !error && (
                <p id={hintId} className="text-sm text-muted">
                    {hint}
                </p>
            )}
            <FieldError id={errorId} message={error} />
        </div>
    );
}

export function FieldError({ id, message }: { id?: string; message?: string | null }) {
    if (!message) return null;
    return (
        <p id={id} className="flex items-start gap-1.5 text-sm font-medium text-danger" role="alert">
            <CircleAlert className="mt-0.5 size-4" aria-hidden />
            {message}
        </p>
    );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(controlClasses, className)} {...props} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, rows = 4, ...props }, ref) {
    return <textarea ref={ref} rows={rows} className={cn(controlClasses, 'min-h-28 leading-relaxed', className)} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...props }, ref) {
    return (
        <select
            ref={ref}
            className={cn(
                controlClasses,
                'appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23647067%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E")] bg-[length:1.25rem] bg-[right_0.85rem_center] bg-no-repeat pr-10',
                className,
            )}
            {...props}
        >
            {children}
        </select>
    );
});

export const Checkbox = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; error?: string | null }>(function Checkbox({ label, error, className, ...props }, ref) {
    const id = useId();
    return (
        <div className={className}>
            <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink">
                <input
                    ref={ref}
                    id={id}
                    type="checkbox"
                    className="mt-0.5 size-5 shrink-0 cursor-pointer rounded border-line accent-forest-900"
                    aria-invalid={Boolean(error)}
                    {...props}
                />
                <span>{label}</span>
            </label>
            <FieldError message={error} />
        </div>
    );
});
