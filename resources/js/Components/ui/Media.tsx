import { Fish, Leaf, Nut, Package, Ship, Snowflake, Sprout, Wheat, type LucideIcon } from 'lucide-react';
import { cn } from '@/Utils';

const icons: Record<string, LucideIcon> = { nut: Nut, wheat: Wheat, leaf: Leaf, snowflake: Snowflake, fish: Fish, package: Package, ship: Ship, sprout: Sprout };

export function CategoryIcon({ icon, className }: { icon?: string | null; className?: string }) {
    const Icon = (icon && icons[icon]) || Sprout;
    return <Icon className={className} aria-hidden />;
}

interface MediaProps {
    src?: string | null;
    alt: string;
    icon?: string | null;
    className?: string;
    imgClassName?: string;
    label?: string;
    eager?: boolean;
}

/**
 * Image with an honest branded placeholder when no authentic photo has been uploaded yet.
 * The wrapper controls the aspect ratio (pass e.g. "aspect-[4/3]").
 */
export function Media({ src, alt, icon, className, imgClassName, label, eager }: MediaProps) {
    return (
        <div className={cn('relative overflow-hidden bg-cream-200', className)}>
            {src ? (
                <img
                    src={src}
                    alt={alt}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                    className={cn('absolute inset-0 size-full object-cover', imgClassName)}
                    {...(eager ? { fetchPriority: 'high' as const } : {})}
                />
            ) : (
                <div className="bg-dots absolute inset-0 flex flex-col items-center justify-center gap-2 bg-forest-900 text-gold-400/80" role="img" aria-label={alt}>
                    <CategoryIcon icon={icon} className="size-1/4 max-h-14 min-h-8 min-w-8 max-w-14" />
                    {label && <span className="px-3 text-center text-xs font-medium text-forest-200">{label}</span>}
                </div>
            )}
        </div>
    );
}
