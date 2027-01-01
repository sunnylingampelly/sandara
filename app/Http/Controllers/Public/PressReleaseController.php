<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\PressRelease;
use App\Services\SeoService;
use App\Support\Presenter;
use Inertia\Inertia;
use Inertia\Response;

class PressReleaseController extends Controller
{
    public function __construct(private SeoService $seo) {}

    public function index(): Response
    {
        return Inertia::render('Public/Press/Index', [
            'seo' => $this->seo->make(['title' => 'Press releases', 'description' => 'News and announcements from SANDARA Aung Co., Limited']),
            'releases' => PressRelease::query()->published()->latest('published_at')->paginate(12)
                ->through(fn ($p) => Presenter::pressCard($p)),
        ]);
    }

    public function show(PressRelease $pressRelease): Response
    {
        abort_unless($pressRelease->status === 'published' && $pressRelease->published_at?->isPast(), 404);

        return Inertia::render('Public/Press/Show', [
            'seo' => $this->seo->make([
                'title' => $pressRelease->seo_title ?: $pressRelease->title,
                'description' => $pressRelease->seo_description ?: $pressRelease->excerpt,
                'image' => $pressRelease->cover_url,
                'type' => 'article',
                'jsonLd' => [[
                    '@context' => 'https://schema.org', '@type' => 'NewsArticle', 'headline' => $pressRelease->title,
                    'datePublished' => $pressRelease->published_at?->toIso8601String(),
                    'dateModified' => $pressRelease->updated_at?->toIso8601String(),
                    'publisher' => ['@type' => 'Organization', 'name' => 'SANDARA Aung Co., Limited'],
                ]],
            ]),
            'release' => [...Presenter::pressCard($pressRelease), 'body' => Presenter::markdown($pressRelease->body)],
            'more' => PressRelease::query()->published()->whereKeyNot($pressRelease->id)->latest('published_at')->limit(3)->get()
                ->map(fn ($p) => Presenter::pressCard($p)),
        ]);
    }
}
