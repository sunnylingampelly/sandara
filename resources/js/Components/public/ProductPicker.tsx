import { Check, LoaderCircle } from 'lucide-react';
import { type KeyboardEvent, useEffect, useId, useState } from 'react';
import { controlClasses } from '@/Components/ui/Form';
import { useDebounce } from '@/Hooks/useDebounce';
import { cn } from '@/Utils';
import { fetchSuggestions } from './SearchSheet';

interface Props {
    id: string;
    value: string;
    productId: number | null;
    onChange: (name: string, productId: number | null) => void;
    invalid?: boolean;
    describedBy?: string;
    onBlur?: () => void;
}

/**
 * Accessible combobox: suggests catalogue products as the buyer types, but also accepts
 * free text for items not listed on the website.
 */
export function ProductPicker({ id, value, productId, onChange, invalid, describedBy, onBlur }: Props) {
    const listId = useId();
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const [options, setOptions] = useState<Awaited<ReturnType<typeof fetchSuggestions>>>([]);
    const [loading, setLoading] = useState(false);
    const term = useDebounce(value.trim(), 200);

    useEffect(() => {
        if (term.length < 2 || productId) {
            setOptions([]);
            return;
        }
        const controller = new AbortController();
        setLoading(true);
        fetchSuggestions(term, controller.signal)
            .then((r) => {
                setOptions(r);
                setActive(-1);
            })
            .catch(() => undefined)
            .finally(() => setLoading(false));
        return () => controller.abort();
    }, [term, productId]);

    const choose = (index: number) => {
        const option = options[index];
        if (!option) return;
        onChange(option.name, option.id);
        setOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (!open || options.length === 0) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((i) => (i + 1) % options.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => (i <= 0 ? options.length - 1 : i - 1));
        } else if (e.key === 'Enter' && active >= 0) {
            e.preventDefault();
            choose(active);
        } else if (e.key === 'Escape') {
            setOpen(false);
        }
    };

    const expanded = open && options.length > 0;

    return (
        <div className="relative">
            <input
                id={id}
                type="text"
                role="combobox"
                aria-expanded={expanded}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                autoComplete="off"
                value={value}
                placeholder="Start typing, e.g. turmeric"
                onChange={(e) => {
                    onChange(e.target.value, null);
                    setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onBlur={() =>
                    window.setTimeout(() => {
                        setOpen(false);
                        onBlur?.();
                    }, 150)
                }
                onKeyDown={onKeyDown}
                className={cn(controlClasses, 'pr-10')}
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-forest-600">
                {loading ? <LoaderCircle className="size-5 animate-spin text-muted" aria-hidden /> : productId ? <Check className="size-5" aria-label="Catalogue product selected" /> : null}
            </span>
            {expanded && (
                <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-raised">
                    {options.map((o, i) => (
                        <li
                            key={o.id}
                            id={`${listId}-${i}`}
                            role="option"
                            aria-selected={i === active}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                choose(i);
                            }}
                            className={cn('flex min-h-12 cursor-pointer flex-col justify-center rounded-lg px-3 py-1.5', i === active ? 'bg-forest-50' : 'hover:bg-cream')}
                        >
                            <span className="font-medium text-forest-950">{o.name}</span>
                            {o.category && <span className="text-xs text-muted">{o.category}</span>}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
