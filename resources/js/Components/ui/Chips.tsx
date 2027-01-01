import { useId } from 'react';
import { cn } from '@/Utils';
import { FieldError } from './Form';

interface ChipGroupProps {
    label: string;
    options: { value: string; label: string }[];
    value: string;
    onChange: (value: string) => void;
    error?: string | null;
    optional?: boolean;
    hint?: string;
    /** scroll: one swipeable row (good for short values); wrap: as many rows as needed. */
    layout?: 'scroll' | 'wrap';
    className?: string;
}

/**
 * Single choice shown as tappable pills: quicker than a dropdown for a handful of options.
 * Native radio buttons underneath, so keyboards and screen readers work as usual.
 * Tapping the selected pill of an optional group clears it.
 */
export function ChipGroup({ label, options, value, onChange, error, optional, hint, layout = 'wrap', className }: ChipGroupProps) {
    const name = useId();
    return (
        <fieldset className={cn('min-w-0 space-y-2', className)} aria-invalid={Boolean(error) || undefined}>
            <legend className="mb-2 text-sm font-semibold text-forest-950">
                {label}
                {optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
            </legend>
            <div className={cn('flex gap-2', layout === 'scroll' ? 'no-scrollbar -mx-1 overflow-x-auto px-1 pb-0.5' : 'flex-wrap')}>
                {options.map((o) => {
                    const checked = value === o.value;
                    return (
                        <label
                            key={o.value}
                            className={cn(
                                'inline-flex min-h-11 shrink-0 cursor-pointer select-none items-center rounded-full border px-4 text-sm font-semibold transition-colors',
                                'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-forest-200',
                                checked ? 'border-forest-900 bg-forest-900 text-white' : 'border-line bg-white text-forest-900 active:bg-cream',
                            )}
                        >
                            <input
                                type="radio"
                                name={name}
                                value={o.value}
                                checked={checked}
                                onChange={() => onChange(o.value)}
                                onClick={() => optional && checked && onChange('')}
                                className="sr-only"
                            />
                            {o.label}
                        </label>
                    );
                })}
            </div>
            {hint && !error && <p className="text-sm text-muted">{hint}</p>}
            <FieldError message={error} />
        </fieldset>
    );
}
