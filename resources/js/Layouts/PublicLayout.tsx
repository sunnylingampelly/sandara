import type { ReactNode } from 'react';
import { BottomNav } from '@/Components/public/BottomNav';
import { Footer } from '@/Components/public/Footer';
import { Header } from '@/Components/public/Header';
import { Flash } from '@/Components/ui/Flash';
import { Seo } from '@/Components/ui/Seo';
import { useShared } from '@/Hooks/useShared';
import { useTypingMode } from '@/Hooks/useTypingMode';
import type { Seo as SeoData } from '@/Types';

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { seo } = useShared<{ seo?: SeoData }>();
    useTypingMode();

    return (
        <div className="flex min-h-dvh flex-col">
            <Seo seo={seo} />
            <a href="#main" className="sr-only z-50 rounded-lg bg-forest-900 font-semibold text-white focus:not-sr-only focus:px-4 focus:py-3 focus:fixed focus:left-4 focus:top-4">
                Skip to content
            </a>
            <Header />
            <main id="main" tabIndex={-1} className="flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] outline-none lg:pb-0">
                {children}
            </main>
            <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
                <Footer />
            </div>
            <BottomNav />
            <Flash className="top-20" />
        </div>
    );
}
