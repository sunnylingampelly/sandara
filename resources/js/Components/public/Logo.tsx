import { Link } from '@inertiajs/react';
import { cn } from '@/Utils';

/**
 * The SANDARA Aung Co., Limited mark on a white tile. The logo's green and red need a white ground to read
 * (as in the original artwork), so the tile works on the dark header, footer and admin too.
 */
export function BrandMark({ className, alt = '' }: { className?: string; alt?: string }) {
    return (
        <span className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-black/5', className)}>
            <picture className="contents">
                <source srcSet="/images/sandara-logo.webp" type="image/webp" />
                <img src="/images/sandara-logo.png" alt={alt} width={640} height={612} className="h-full w-full object-contain" />
            </picture>
        </span>
    );
}

export function Logo({ light, className }: { light?: boolean; className?: string }) {
    return (
        <Link href="/" className={cn('flex min-h-11 items-center gap-2.5 rounded-lg', className)} aria-label="SANDARA Aung Co., Limited, home">
            <BrandMark />
            <span className="leading-none">
                <span className={cn('block font-heading text-lg font-extrabold tracking-tight', light ? 'text-white' : 'text-forest-900')}>SANDARA</span>
                <span className={cn('mt-0.5 block whitespace-nowrap text-[0.68rem] font-semibold uppercase tracking-[0.1em]', light ? 'text-gold-300' : 'text-forest-600')}>
                    Aung Co., Limited
                </span>
            </span>
        </Link>
    );
}
