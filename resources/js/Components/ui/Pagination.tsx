import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Paginated } from '@/Types';
import { cn } from '@/Utils';

/** Previous/next on mobile, numbered pages from tablet up. */
export function Pagination({ meta, className }: { meta: Pick<Paginated<unknown>, 'links' | 'current_page' | 'last_page' | 'prev_page_url' | 'next_page_url'>; className?: string }) {
    if (meta.last_page <= 1) return null;
    const pages = meta.links.slice(1, -1);
    const navBtn = 'inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-forest-900';

    return (
        <nav aria-label="Pagination" className={cn('flex items-center justify-between gap-2', className)}>
            {meta.prev_page_url ? (
                <Link href={meta.prev_page_url} preserveScroll={false} className={navBtn} rel="prev">
                    <ChevronLeft className="size-4" aria-hidden /> Previous
                </Link>
            ) : (
                <span className={cn(navBtn, 'opacity-40')} aria-hidden>
                    <ChevronLeft className="size-4" /> Previous
                </span>
            )}
            <p className="text-sm text-muted sm:hidden">
                Page {meta.current_page} of {meta.last_page}
            </p>
            <ul className="hidden items-center gap-1 sm:flex">
                {pages.map((link, i) =>
                    link.url ? (
                        <li key={i}>
                            <Link
                                href={link.url}
                                aria-current={link.active ? 'page' : undefined}
                                className={cn('inline-flex size-11 items-center justify-center rounded-xl text-sm font-semibold', link.active ? 'bg-forest-900 text-white' : 'text-forest-900 hover:bg-forest-50')}
                            >
                                {link.label}
                            </Link>
                        </li>
                    ) : (
                        <li key={i} className="px-1 text-muted" aria-hidden>
                            …
                        </li>
                    ),
                )}
            </ul>
            {meta.next_page_url ? (
                <Link href={meta.next_page_url} className={navBtn} rel="next">
                    Next <ChevronRight className="size-4" aria-hidden />
                </Link>
            ) : (
                <span className={cn(navBtn, 'opacity-40')} aria-hidden>
                    Next <ChevronRight className="size-4" />
                </span>
            )}
        </nav>
    );
}
