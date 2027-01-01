import { useEffect, useState } from 'react';
import { useSite } from '@/Hooks/useShared';
import { cn } from '@/Utils';

function format(timeZone: string): { time: string; day: string } {
    const now = new Date();
    return {
        time: new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false }).format(now),
        day: new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short' }).format(now),
    };
}

/**
 * Current time at the company's office (Hong Kong). Filled in after the page loads, so the
 * server-rendered HTML never disagrees with the visitor's clock.
 */
export function LocalTime({ className, withDay }: { className?: string; withDay?: boolean }) {
    const { location } = useSite();
    const [now, setNow] = useState<{ time: string; day: string } | null>(null);

    useEffect(() => {
        const tick = () => setNow(format(location.timezone));
        tick();
        const id = window.setInterval(tick, 20_000);
        return () => window.clearInterval(id);
    }, [location.timezone]);

    return (
        <time className={cn('tabular-nums', className)} suppressHydrationWarning>
            {now ? `${withDay ? `${now.day} ` : ''}${now.time}` : '--:--'} {location.timezoneLabel}
        </time>
    );
}
