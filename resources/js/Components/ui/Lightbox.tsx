import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '@/Hooks/useFocusTrap';
import { useLockBodyScroll } from '@/Hooks/useLockBodyScroll';

export interface LightboxImage {
    url: string;
    alt: string;
    caption?: string | null;
}

interface Props {
    images: LightboxImage[];
    index: number | null;
    onClose: () => void;
    onIndexChange: (index: number) => void;
}

/** Full-screen image viewer with swipe, keyboard arrows and focus management. */
export function Lightbox({ images, index, onClose, onIndexChange }: Props) {
    const open = index !== null && images.length > 0;
    const ref = useRef<HTMLDivElement>(null);
    const startX = useRef<number | null>(null);
    const [dragX, setDragX] = useState(0);

    useLockBodyScroll(open);
    useFocusTrap(ref, open, onClose);

    const go = useCallback(
        (delta: number) => {
            if (index === null) return;
            onIndexChange((index + delta + images.length) % images.length);
        },
        [index, images.length, onIndexChange],
    );

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, go]);

    if (!open || index === null) return null;
    const image = images[index];

    return createPortal(
        <div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={`Image ${index + 1} of ${images.length}: ${image.alt}`}
            tabIndex={-1}
            className="fixed inset-0 z-[70] flex animate-fade-in flex-col bg-black/95 text-white outline-none"
        >
            <div className="flex items-center justify-between px-3 pt-safe">
                <p className="px-2 py-4 text-sm tabular-nums text-white/80" aria-live="polite">
                    {index + 1} / {images.length}
                </p>
                <button type="button" onClick={onClose} className="inline-flex size-12 items-center justify-center rounded-full hover:bg-white/10" aria-label="Close viewer" data-autofocus>
                    <X className="size-6" aria-hidden />
                </button>
            </div>
            <div
                className="relative flex flex-1 touch-pan-y items-center justify-center overflow-hidden px-2"
                onPointerDown={(e) => (startX.current = e.clientX)}
                onPointerMove={(e) => startX.current !== null && setDragX(e.clientX - startX.current)}
                onPointerUp={() => {
                    if (Math.abs(dragX) > 60) go(dragX < 0 ? 1 : -1);
                    startX.current = null;
                    setDragX(0);
                }}
                onPointerCancel={() => {
                    startX.current = null;
                    setDragX(0);
                }}
            >
                <img
                    key={image.url}
                    src={image.url}
                    alt={image.alt}
                    draggable={false}
                    className="max-h-full max-w-full select-none object-contain transition-transform duration-150"
                    style={{ transform: `translateX(${dragX}px)` }}
                />
                {images.length > 1 && (
                    <>
                        <button type="button" onClick={() => go(-1)} className="absolute left-2 hidden size-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:inline-flex" aria-label="Previous image">
                            <ChevronLeft className="size-6" aria-hidden />
                        </button>
                        <button type="button" onClick={() => go(1)} className="absolute right-2 hidden size-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:inline-flex" aria-label="Next image">
                            <ChevronRight className="size-6" aria-hidden />
                        </button>
                    </>
                )}
            </div>
            <div className="px-4 py-4 pb-safe text-center text-sm text-white/80">{image.caption ?? image.alt}</div>
        </div>,
        document.body,
    );
}
