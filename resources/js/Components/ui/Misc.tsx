import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/Utils';

export function Badge({ children, tone = 'green', className }: { children: ReactNode; tone?: 'green' | 'gold' | 'gray' | 'red' | 'blue'; className?: string }) {
    const tones = {
        green: 'bg-forest-50 text-forest-800 ring-forest-100',
        gold: 'bg-gold-50 text-gold-700 ring-gold-100',
        gray: 'bg-cream text-muted ring-line',
        red: 'bg-danger-50 text-danger ring-red-100',
        blue: 'bg-sky-50 text-sky-800 ring-sky-100',
    };
    return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset', tones[tone], className)}>{children}</span>;
}

export function Card({ children, className, as: Tag = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' | 'li' }) {
    return <Tag className={cn('rounded-[var(--radius-card)] border border-line bg-white shadow-card', className)}>{children}</Tag>;
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
    return (
        <div className="flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-forest-200 bg-white/60 px-6 py-12 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-600 [&_svg]:size-7">{icon}</div>
            <h2 className="text-lg font-bold">{title}</h2>
            {children && <div className="mt-1.5 max-w-md text-muted">{children}</div>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function Prose({ html, className }: { html: string | null; className?: string }) {
    if (!html) return null;
    return (
        <div
            className={cn(
                'prose max-w-none prose-headings:font-heading prose-headings:text-forest-950 prose-p:text-ink prose-a:text-forest-700 prose-a:underline-offset-2 prose-strong:text-forest-950 prose-li:marker:text-forest-500 prose-table:text-sm prose-th:text-left',
                className,
            )}
            // Markdown is rendered and escaped server-side (App\Support\Presenter::markdown).
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}

export interface Crumb {
    label: string;
    href?: string;
}

export function Breadcrumbs({ items, className, light }: { items: Crumb[]; className?: string; light?: boolean }) {
    return (
        <nav aria-label="Breadcrumb" className={cn('hidden text-sm md:block', light ? 'text-forest-200' : 'text-muted', className)}>
            <ol className="flex flex-wrap items-center gap-1">
                {items.map((item, i) => (
                    <li key={i} className="flex items-center gap-1">
                        {i > 0 && <ChevronRight className={cn('size-3.5', light ? 'text-gold-400' : 'text-forest-300')} aria-hidden />}
                        {item.href && i < items.length - 1 ? (
                            <Link href={item.href} className={cn('rounded hover:underline', light ? 'hover:text-white' : 'hover:text-forest-900')}>
                                {item.label}
                            </Link>
                        ) : (
                            <span aria-current={i === items.length - 1 ? 'page' : undefined} className={light ? 'text-white' : 'text-ink'}>
                                {item.label}
                            </span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
