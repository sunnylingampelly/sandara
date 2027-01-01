import { Head } from '@inertiajs/react';
import type { Seo as SeoData } from '@/Types';

/** Page meta tags. Rendered into the HTML head on the server when Inertia SSR is running. */
export function Seo({ seo }: { seo?: SeoData | null }) {
    if (!seo) return null;
    return (
        <Head>
            <title>{seo.title}</title>
            <meta head-key="description" name="description" content={seo.description} />
            <link head-key="canonical" rel="canonical" href={seo.canonical} />
            <meta head-key="robots" name="robots" content={seo.noindex ? 'noindex, follow' : 'index, follow'} />
            <meta head-key="og:type" property="og:type" content={seo.type === 'product' ? 'website' : seo.type} />
            <meta head-key="og:title" property="og:title" content={seo.title} />
            <meta head-key="og:description" property="og:description" content={seo.description} />
            <meta head-key="og:url" property="og:url" content={seo.canonical} />
            <meta head-key="og:site_name" property="og:site_name" content="SANDARA Aung Co., Limited" />
            <meta head-key="og:locale" property="og:locale" content="en_HK" />
            {seo.image && <meta head-key="og:image" property="og:image" content={seo.image} />}
            <meta head-key="twitter:card" name="twitter:card" content={seo.image ? 'summary_large_image' : 'summary'} />
            {seo.jsonLd.map((data, i) => (
                <script key={i} head-key={`ld-${i}`} type="application/ld+json">
                    {JSON.stringify(data).replace(/</g, '\\u003c')}
                </script>
            ))}
        </Head>
    );
}
