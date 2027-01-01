import { router } from '@inertiajs/react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useShared } from '@/Hooks/useShared';
import { cn } from '@/Utils';

/** Toast for one-off server messages (saved, deleted, errors). */
export function Flash({ className }: { className?: string }) {
    const { flash } = useShared();
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        if (flash.error) setMessage({ type: 'error', text: flash.error });
        else if (flash.success) setMessage({ type: 'success', text: flash.success });
    }, [flash.success, flash.error]);

    useEffect(() => router.on('start', () => setMessage(null)), []);

    useEffect(() => {
        if (!message) return;
        const id = window.setTimeout(() => setMessage(null), message.type === 'error' ? 8000 : 4500);
        return () => window.clearTimeout(id);
    }, [message]);

    return (
        <div aria-live="polite" className={cn('pointer-events-none fixed inset-x-0 z-[80] flex justify-center px-4', className ?? 'top-4')}>
            {message && (
                <div
                    role={message.type === 'error' ? 'alert' : 'status'}
                    className={cn(
                        'pointer-events-auto flex w-full max-w-md animate-sheet-up items-start gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-raised',
                        message.type === 'error' ? 'bg-danger text-white' : 'bg-forest-900 text-white',
                    )}
                >
                    {message.type === 'error' ? <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden /> : <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden />}
                    <p className="flex-1 py-0.5">{message.text}</p>
                    <button type="button" onClick={() => setMessage(null)} className="-my-1 -mr-2 inline-flex size-9 items-center justify-center rounded-full hover:bg-white/10" aria-label="Dismiss">
                        <X className="size-4" aria-hidden />
                    </button>
                </div>
            )}
        </div>
    );
}
