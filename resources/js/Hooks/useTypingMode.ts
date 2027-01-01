import { useEffect } from 'react';

const TEXT_FIELD = 'textarea, select, input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=range]):not([type=file]):not([type=color])';

function isTextField(el: Element | null): boolean {
    return el instanceof HTMLElement && (el.matches(TEXT_FIELD) || el.isContentEditable);
}

/**
 * Marks <html data-typing> while a text field has focus, so fixed bars (bottom tab bar,
 * sticky enquiry bar) can get out of the way of the on-screen keyboard. Style with the
 * `typing:` variant. The short delay stops the bars flickering when moving between fields.
 */
export function useTypingMode() {
    useEffect(() => {
        const root = document.documentElement;
        let timer: number | undefined;

        const onFocusIn = (e: FocusEvent) => {
            if (!isTextField(e.target as Element)) return;
            window.clearTimeout(timer);
            root.dataset.typing = '';
        };
        const onFocusOut = () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                if (!isTextField(document.activeElement)) delete root.dataset.typing;
            }, 120);
        };

        document.addEventListener('focusin', onFocusIn);
        document.addEventListener('focusout', onFocusOut);
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener('focusin', onFocusIn);
            document.removeEventListener('focusout', onFocusOut);
            delete root.dataset.typing;
        };
    }, []);
}
