import { useEffect, useState } from 'react';

/**
 * The part of the screen not covered by the on-screen keyboard. Lets a full-screen
 * sheet end exactly at the top of the keyboard, so its action button stays visible.
 *
 * Android Chrome resizes the page for the keyboard (see interactive-widget in the
 * viewport meta tag); iOS Safari only shrinks the visual viewport. Reading the visual
 * viewport covers both. Values are read again after the keyboard finishes animating,
 * because some browsers report an in-between size first.
 */
export function useVisualViewport(active: boolean): { height: number; top: number } | null {
    const [box, setBox] = useState<{ height: number; top: number } | null>(null);

    useEffect(() => {
        const vv = window.visualViewport;
        if (!active || !vv) return;
        let timers: number[] = [];
        const read = () => setBox((prev) => (prev && prev.height === vv.height && prev.top === vv.offsetTop ? prev : { height: vv.height, top: vv.offsetTop }));
        const update = () => {
            read();
            timers.forEach(window.clearTimeout);
            timers = [150, 400].map((ms) => window.setTimeout(read, ms));
        };
        update();
        vv.addEventListener('resize', update);
        vv.addEventListener('scroll', update);
        window.addEventListener('resize', update);
        return () => {
            timers.forEach(window.clearTimeout);
            vv.removeEventListener('resize', update);
            vv.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [active]);

    return active ? box : null;
}
