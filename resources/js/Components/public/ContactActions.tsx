import { Mail, MessageCircle, Phone } from 'lucide-react';
import { ButtonLink } from '@/Components/ui/Button';
import { useSite } from '@/Hooks/useShared';
import { cn, telHref, whatsappHref } from '@/Utils';

/** Tap-to-call, WhatsApp (only when an approved number is configured) and email. */
export function ContactActions({ message, className, stacked }: { message?: string; className?: string; stacked?: boolean }) {
    const site = useSite();
    return (
        <div className={cn('grid gap-2', stacked ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3', className)}>
            {site.phone && (
                <ButtonLink href={telHref(site.phone)} variant="primary" icon={<Phone className="size-5" aria-hidden />} full>
                    Call us
                </ButtonLink>
            )}
            {site.whatsapp && (
                <ButtonLink href={whatsappHref(site.whatsapp, message)} variant="secondary" icon={<MessageCircle className="size-5 text-forest-600" aria-hidden />} full>
                    WhatsApp
                </ButtonLink>
            )}
            {site.email && (
                <ButtonLink href={`mailto:${site.email}`} variant="secondary" icon={<Mail className="size-5 text-forest-600" aria-hidden />} full>
                    Email
                </ButtonLink>
            )}
        </div>
    );
}
