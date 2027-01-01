import { useEffect } from 'react';

let locks = 0;

/** Prevents the page behind an open sheet or viewer from scrolling. */
export function useLockBodyScroll(locked: boolean) {
    useEffect(() => {
        if (!locked) return;
        locks += 1;
        const { overflow, paddingRight } = document.body.style;
        const scrollbar = window.innerWidth - document.documentElement.clientWidth;
        document.body.style.overflow = 'hidden';
        if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
        return () => {
            locks -= 1;
            if (locks === 0) {
                document.body.style.overflow = overflow;
                document.body.style.paddingRight = paddingRight;
            }
        };
    }, [locked]);
}
