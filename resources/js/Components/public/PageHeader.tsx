import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from '@/Components/ui/Misc';
import { cn } from '@/Utils';

interface Props {
    title: ReactNode;
    intro?: ReactNode;
    eyebrow?: ReactNode;
    crumbs?: Crumb[];
    /** Where the mobile back arrow goes when there is no in-app history. */
    back?: string;
    actions?: ReactNode;
    className?: string;
    children?: ReactNode;
    /** Optional background photo, shown under a dark overlay. */
    image?: string | null;
}

/** Inner-page header: app-style back arrow on phones, breadcrumbs on larger screens. */
export function PageHeader({ title, intro, eyebrow, crumbs, back, actions, className, children, image }: Props) {
    const goBack = (e: React.MouseEvent) => {
        if (window.history.length > 1 && document.referrer.startsWith(window.location.origin)) {
            e.preventDefault();
            window.history.back();
        }
    };

    return (
        <div className={cn('bg-dots relative isolate overflow-hidden border-b-4 border-gold-400 bg-forest-950 text-white', className)}>
            {image && (
                <>
                    <img src={image} alt="" className="absolute inset-0 -z-10 size-full object-cover" decoding="async" />
                    <span className="absolute inset-0 -z-10 bg-forest-950/80" aria-hidden />
                </>
            )}
            <div className="container-page relative py-6 sm:py-10 lg:py-14">
                {crumbs && <Breadcrumbs items={crumbs} className="mb-4" light />}
                <div className="flex items-start gap-2">
                    {back && (
                        <Link href={back} onClick={goBack} className="-ml-2 mt-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10 md:hidden" aria-label="Back">
                            <ArrowLeft className="size-5" aria-hidden />
                        </Link>
                    )}
                    <div className="min-w-0 flex-1">
                        {eyebrow && <p className="eyebrow eyebrow-dark mb-2">{eyebrow}</p>}
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <h1 className="text-[1.85rem] font-extrabold leading-tight text-white sm:text-[2.6rem]">{title}</h1>
                            {actions && <div className="hidden sm:block">{actions}</div>}
                        </div>
                        {intro && <p className="mt-3 max-w-3xl text-base leading-relaxed text-forest-100 sm:text-lg">{intro}</p>}
                    </div>
                </div>
                {children}
            </div>
        </div>
    );
}

export function SectionHeading({ title, intro, action, id, className, eyebrow, light }: { title: ReactNode; intro?: ReactNode; action?: ReactNode; id?: string; className?: string; eyebrow?: ReactNode; light?: boolean }) {
    return (
        <div className={cn('mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-10', className)}>
            <div className="max-w-2xl">
                {eyebrow && <p className={cn('eyebrow mb-2', light && 'eyebrow-dark')}>{eyebrow}</p>}
                <h2 id={id} className={cn('text-[1.7rem] font-extrabold leading-tight sm:text-[2.35rem]', light && 'text-white')}>
                    {title}
                </h2>
                {intro && <p className={cn('mt-2 sm:text-lg', light ? 'text-forest-100' : 'text-muted')}>{intro}</p>}
            </div>
            {action}
        </div>
    );
}
