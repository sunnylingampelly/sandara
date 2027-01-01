import { X } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '@/Hooks/useFocusTrap';
import { useLockBodyScroll } from '@/Hooks/useLockBodyScroll';
import { useVisualViewport } from '@/Hooks/useVisualViewport';
import { cn } from '@/Utils';

interface Props {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    subtitle?: ReactNode;
    /** Rendered under the title, e.g. a step indicator. */
    header?: ReactNode;
    /** Must fill the remaining height: typically a flex column with a scrolling body and a footer. */
    children: ReactNode;
}

/**
 * Full-height bottom sheet for tasks such as forms on phones and tablets. It covers the
 * tab bar, shrinks above the on-screen keyboard, and stays mounted once opened so a
 * visitor who closes it by accident keeps what they typed.
 */
export function FullSheet({ open, onClose, title, subtitle, header, children }: Props) {
    const panel = useRef<HTMLDivElement>(null);
    const titleId = useId();
    const [mounted, setMounted] = useState(false);
    const [everOpened, setEverOpened] = useState(false);
    const viewport = useVisualViewport(open);

    useEffect(() => setMounted(true), []);
    useEffect(() => {
        if (open) setEverOpened(true);
    }, [open]);
    useLockBodyScroll(open);
    useFocusTrap(panel, open, onClose);

    if (!mounted || !everOpened) return null;

    return createPortal(
        <div
            className={cn('fixed inset-x-0 top-0 z-[60] flex h-dvh items-end justify-center sm:items-center sm:p-6', open ? 'animate-fade-in' : 'hidden')}
            style={viewport ? { top: viewport.top, height: viewport.height } : undefined}
        >
            <div className="absolute inset-0 bg-forest-950/60" onClick={onClose} aria-hidden />
            <div
                ref={panel}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                className="relative flex h-[calc(100%-0.75rem-env(safe-area-inset-top))] w-full animate-sheet-up flex-col overflow-hidden rounded-t-3xl bg-cream shadow-raised outline-none typing:h-full typing:rounded-t-none sm:h-auto sm:max-h-full sm:max-w-lg sm:rounded-3xl sm:typing:h-auto sm:typing:rounded-3xl"
            >
                <div className="shrink-0 border-b border-line bg-white">
                    <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line typing:hidden sm:hidden" aria-hidden />
                    <div className="flex items-center gap-3 px-5 pb-3 pt-2 typing:py-1.5 sm:pt-4">
                        <div className="min-w-0 flex-1">
                            <h2 id={titleId} className="truncate text-lg font-bold text-forest-950 typing:text-base">
                                {title}
                            </h2>
                            {subtitle && <p className="truncate text-sm text-muted typing:hidden">{subtitle}</p>}
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-cream text-forest-900 active:bg-cream-200 typing:size-10"
                            aria-label="Close"
                        >
                            <X className="size-5" aria-hidden />
                        </button>
                    </div>
                    {/* Step indicator etc.: hidden while the keyboard is up, to give the fields room. */}
                    {header && <div className="typing:hidden">{header}</div>}
                </div>
                <div className="flex min-h-0 flex-1 flex-col">{children}</div>
            </div>
        </div>,
        document.body,
    );
}
