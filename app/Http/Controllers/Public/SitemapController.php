<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Page;
use App\Models\PressRelease;
use App\Models\Product;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

class SitemapController extends Controller
{
    public function sitemap(): Response
    {
        $xml = Cache::remember('sitemap.xml', now()->addHour(), function () {
            $static = ['/', '/products', '/brands', '/about', '/team', '/gallery', '/contact', '/quote', '/certificates',
                '/achievements', '/global-presence', '/press-releases', '/brand-guidelines',
                '/privacy-policy', '/terms-and-conditions', '/cookie-policy'];

            // Built-in pages only appear while they exist and are published.
            $pages = Page::query()->where('is_published', true)->get(['slug', 'updated_at'])->keyBy('slug');
            $static = array_values(array_filter($static, fn ($p) => ! in_array(ltrim($p, '/'), Page::SYSTEM_SLUGS, true) || $pages->has(ltrim($p, '/'))));

            $urls = array_map(fn ($p) => ['loc' => url($p), 'lastmod' => null], $static);
            foreach ($pages->reject(fn ($p) => in_array($p->slug, Page::SYSTEM_SLUGS, true)) as $page) {
                $urls[] = ['loc' => url('/'.$page->slug), 'lastmod' => $page->updated_at];
            }
            foreach (Category::query()->active()->get(['slug', 'updated_at']) as $c) {
                $urls[] = ['loc' => url('/products/category/'.$c->slug), 'lastmod' => $c->updated_at];
            }
            foreach (Product::query()->active()->get(['slug', 'updated_at']) as $p) {
                $urls[] = ['loc' => url('/products/'.$p->slug), 'lastmod' => $p->updated_at];
            }
            foreach (Brand::query()->active()->get(['slug', 'updated_at']) as $b) {
                $urls[] = ['loc' => url('/brands/'.$b->slug), 'lastmod' => $b->updated_at];
            }
            foreach (PressRelease::query()->published()->get(['slug', 'updated_at']) as $r) {
                $urls[] = ['loc' => url('/press-releases/'.$r->slug), 'lastmod' => $r->updated_at];
            }

            $body = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
            foreach ($urls as $u) {
                $body .= '  <url><loc>'.e($u['loc']).'</loc>'.($u['lastmod'] ? '<lastmod>'.$u['lastmod']->toAtomString().'</lastmod>' : '')."</url>\n";
            }

            return $body.'</urlset>';
        });

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    public function robots(): Response
    {
        $lines = app()->isProduction()
            ? ['User-agent: *', 'Disallow: /admin', 'Disallow: /api', 'Disallow: /search', '', 'Sitemap: '.url('/sitemap.xml')]
            : ['User-agent: *', 'Disallow: /'];

        return response(implode("\n", $lines)."\n", 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }
}
