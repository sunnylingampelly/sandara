import { Link } from '@inertiajs/react';
import { cn } from '@/Utils';

/** Placeholder mark + wordmark. Replace /images/sandara-mark.svg with the approved logo. */
export function Logo({ light, className }: { light?: boolean; className?: string }) {
    return (
        <Link href="/" className={cn('flex min-h-11 items-center gap-2.5 rounded-lg', className)} aria-label="Sandara home">
            <img src="/images/sandara-mark.svg" alt="" width={36} height={36} className="size-9" />
            <span className="leading-none">
                <span className={cn('block font-heading text-lg font-extrabold tracking-tight', light ? 'text-white' : 'text-forest-900')}>Sandara</span>
                <span className={cn('mt-0.5 block whitespace-nowrap text-[0.68rem] font-semibold uppercase tracking-[0.12em]', light ? 'text-gold-300' : 'text-forest-600')}>Agro trade</span>
            </span>
        </Link>
    );
}
