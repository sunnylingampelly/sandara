import { Link } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/Utils';

type Variant = 'primary' | 'gold' | 'secondary' | 'ghost' | 'danger' | 'light';
type Size = 'sm' | 'md' | 'lg';

const base =
    'inline-flex select-none items-center justify-center gap-2 rounded-xl font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:shrink-0';

const variants: Record<Variant, string> = {
    primary: 'bg-forest-900 text-white hover:bg-forest-800 active:bg-forest-950',
    gold: 'bg-gold-400 text-forest-950 hover:bg-gold-300 active:bg-gold-500',
    secondary: 'border border-line bg-white text-forest-900 hover:border-forest-200 hover:bg-forest-50',
    ghost: 'text-forest-900 hover:bg-forest-50',
    danger: 'bg-danger text-white hover:bg-red-800',
    light: 'bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20',
};

const sizes: Record<Size, string> = {
    sm: 'min-h-10 px-3.5 text-sm',
    md: 'min-h-12 px-5 text-[0.95rem]',
    lg: 'min-h-14 px-6 text-base',
};

interface StyleProps {
    variant?: Variant;
    size?: Size;
    full?: boolean;
    icon?: ReactNode;
    iconRight?: ReactNode;
}

export function buttonClasses({ variant = 'primary', size = 'md', full }: StyleProps = {}) {
    return cn(base, variants[variant], sizes[size], full && 'w-full');
}

export function Button({
    variant,
    size,
    full,
    icon,
    iconRight,
    loading,
    className,
    children,
    type = 'button',
    ...props
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
    return (
        <button type={type} className={cn(buttonClasses({ variant, size, full }), className)} disabled={loading || props.disabled} {...props}>
            {loading ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : icon}
            {children}
            {iconRight}
        </button>
    );
}

/** Link styled as a button. Internal paths use Inertia; external/tel/mailto use a plain anchor. */
export function ButtonLink({
    href,
    variant,
    size,
    full,
    icon,
    iconRight,
    className,
    children,
    external,
    ...props
}: StyleProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; external?: boolean }) {
    const classes = cn(buttonClasses({ variant, size, full }), className);
    const isExternal = external || /^(https?:|tel:|mailto:)/.test(href) || href.startsWith('/storage/');
    if (isExternal) {
        const newTab = /^https?:/.test(href) || href.startsWith('/storage/');
        return (
            <a href={href} className={classes} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>
                {icon}
                {children}
                {iconRight}
            </a>
        );
    }
    return (
        <Link href={href} className={classes} {...(props as object)}>
            {icon}
            {children}
            {iconRight}
        </Link>
    );
}
