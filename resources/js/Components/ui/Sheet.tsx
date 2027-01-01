import { X } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '@/Hooks/useFocusTrap';
import { useLockBodyScroll } from '@/Hooks/useLockBodyScroll';
import { cn } from '@/Utils';

interface SheetProps {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    description?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    /** bottom: slides up on mobile, centred dialog on larger screens. side: right-hand drawer. */
    placement?: 'bottom' | 'side';
    size?: 'md' | 'lg';
}

/** Accessible modal sheet used for filters, search, menus and admin drawers. */
export function Sheet({ open, onClose, title, description, children, footer, placement = 'bottom', size = 'md' }: SheetProps) {
    const panel = useRef<HTMLDivElement>(null);
    const titleId = useId();
    const descId = useId();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);
    useLockBodyScroll(open);
    useFocusTrap(panel, open, onClose);

    if (!mounted || !open) return null;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex animate-fade-in items-end justify-center sm:items-center">
            <div className="absolute inset-0 bg-forest-950/50" onClick={onClose} aria-hidden />
            <div
                ref={panel}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={description ? descId : undefined}
                tabIndex={-1}
                className={cn(
                    'relative flex max-h-[92dvh] w-full flex-col bg-white shadow-raised outline-none',
                    placement === 'bottom'
                        ? cn('animate-sheet-up rounded-t-3xl sm:rounded-3xl', size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg')
                        : 'ml-auto h-dvh max-h-dvh animate-fade-in sm:h-dvh sm:max-w-md sm:rounded-none',
                )}
            >
                {placement === 'bottom' && <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden />}
                <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-3 pt-3 sm:pt-5">
                    <div className="min-w-0">
                        <h2 id={titleId} className="text-lg font-bold">
                            {title}
                        </h2>
                        {description && (
                            <p id={descId} className="mt-0.5 text-sm text-muted">
                                {description}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-cream"
                        aria-label="Close"
                    >
                        <X className="size-5" aria-hidden />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
                {footer && <div className="border-t border-line px-5 py-3 pb-safe">{footer}</div>}
            </div>
        </div>,
        document.body,
    );
}
