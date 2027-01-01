/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(' ');
}

export function telHref(phone: string): string {
    return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

export function whatsappHref(number: string, text?: string): string {
    const digits = number.replace(/\D/g, '');
    return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/** Format phone numbers loosely for display without changing the dialled value. */
export function displayPhone(phone: string): string {
    const compact = phone.replace(/[^\d+]/g, '');
    const uk = compact.match(/^\+44(\d{4})(\d{6})$/);
    if (uk) return `+44 ${uk[1]} ${uk[2]}`;
    const hk = compact.match(/^\+852(\d{4})(\d{4})$/);
    if (hk) return `+852 ${hk[1]} ${hk[2]}`;
    return phone.replace(/^(\+\d{2})(\d)/, '$1 $2');
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Timezone-pinned so server and client render identical markup. */
export function formatDate(iso: string | null | undefined): string {
    if (!iso) return '';
    const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
    return Number.isNaN(date.getTime()) ? iso : dateFormatter.format(date);
}

export function initials(name: string): string {
    return name
        .replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
    return `${count} ${count === 1 ? singular : plural}`;
}

/** Strip the host so links rendered from server URLs stay client-side Inertia visits. */
export function toPath(url: string): string {
    try {
        const parsed = new URL(url, 'http://local');
        return parsed.pathname + parsed.search + parsed.hash;
    } catch {
        return url;
    }
}
