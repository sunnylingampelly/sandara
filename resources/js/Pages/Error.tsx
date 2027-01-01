import { BrandMark } from '@/Components/public/Logo';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, House } from 'lucide-react';
import { buttonClasses } from '@/Components/ui/Button';

const messages: Record<number, { title: string; text: string }> = {
    403: { title: 'Access denied', text: 'You do not have permission to view this page.' },
    404: { title: 'Page not found', text: 'The page you are looking for has moved or no longer exists.' },
    429: { title: 'Too many requests', text: 'Please wait a minute and try again.' },
    500: { title: 'Something went wrong', text: 'An unexpected error occurred on our side. Please try again shortly.' },
    503: { title: 'Down for maintenance', text: 'We are making improvements and will be back shortly.' },
};

/** Standalone error page: works even when shared site data is unavailable. */
export default function Error({ status }: { status: number }) {
    const { title, text } = messages[status] ?? messages[500];
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center bg-cream px-6 py-16 text-center">
            <Head>
                <title>{`${title} | SANDARA Aung Co., Limited`}</title>
                <meta name="robots" content="noindex" />
            </Head>
            <BrandMark alt="SANDARA Aung Co., Limited" className="size-16 rounded-2xl p-1.5" />
            <p className="mt-6 font-heading text-6xl font-extrabold text-forest-200">{status}</p>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{title}</h1>
            <p className="mt-2 max-w-md text-muted">{text}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/" className={buttonClasses({ size: 'lg' })}>
                    <House className="size-5" aria-hidden /> Go to home page
                </Link>
                <Link href="/products" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
                    <ArrowLeft className="size-5" aria-hidden /> Browse products
                </Link>
            </div>
        </main>
    );
}
