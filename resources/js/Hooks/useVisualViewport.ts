import { useEffect, useState } from 'react';

/**
 * The part of the screen not covered by the on-screen keyboard. Lets a full-screen
 * sheet shrink when the keyboard opens, so its action button stays visible (iOS does
 * not resize the page for the keyboard; Android does, and this copes with both).
 */
export function useVisualViewport(active: boolean): { height: number; top: number } | null {
    const [box, setBox] = useState<{ height: number; top: number } | null>(null);

    useEffect(() => {
        const vv = window.visualViewport;
        if (!active || !vv) return;
        const update = () => setBox({ height: vv.height, top: vv.offsetTop });
        update();
        vv.addEventListener('resize', update);
        vv.addEventListener('scroll', update);
        return () => {
            vv.removeEventListener('resize', update);
            vv.removeEventListener('scroll', update);
        };
    }, [active]);

    return active ? box : null;
}
