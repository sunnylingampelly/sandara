<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Achievement;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Certificate;
use App\Models\GalleryItem;
use App\Models\Office;
use App\Models\Page;
use App\Models\Product;
use App\Models\TeamMember;
use App\Services\MediaService;
use App\Services\SeoService;
use App\Services\SettingsService;
use App\Support\Presenter;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function __construct(private SeoService $seo) {}

    public function about(SettingsService $settings): Response
    {
        $page = $this->page('about');
        $offices = Office::query()->active()->ordered()->get();

        return Inertia::render('Public/About', [
            'seo' => $this->seo->make(['title' => $page->seo_title ?: 'About SANDARA Aung Co., Limited, Hong Kong', 'description' => $page->seo_description ?: $page->summary, 'jsonLd' => [$this->seo->organization()]]),
            'page' => $this->pagePayload($page),
            'facts' => [
                ['label' => 'Headquarters', 'value' => config('sandara.locality').', '.config('sandara.region')],
                ['label' => 'Registered company', 'value' => $settings->get('legal_name') ?: null],
                ['label' => 'Founded', 'value' => $settings->get('founded_year') ?: null],
                ['label' => 'Offices', 'value' => $offices->isEmpty() ? null : $offices->count().' in '.$offices->pluck('country_code')->unique()->count().' '.Str::plural('country', $offices->pluck('country_code')->unique()->count())],
                ['label' => 'Products', 'value' => ($n = Product::query()->active()->count()) ? $n.' listed across '.Category::query()->active()->count().' categories' : null],
                ['label' => 'Brands', 'value' => Brand::query()->active()->pluck('name')->implode(', ') ?: null],
            ],
            'offices' => $offices->map(fn ($o) => Presenter::office($o)),
        ]);
    }

    public function team(): Response
    {
        $members = TeamMember::query()->active()->ordered()->get();

        return Inertia::render('Public/Team', [
            'seo' => $this->seo->make(['title' => 'Our team', 'description' => 'Meet the people behind SANDARA Aung Co., Limited.']),
            'leadership' => $members->where('department', 'leadership')->values()->map(fn ($m) => $this->member($m)),
            'operations' => $members->where('department', '!=', 'leadership')->values()->map(fn ($m) => $this->member($m)),
        ]);
    }

    public function certificates(): Response
    {
        return Inertia::render('Public/Certificates', [
            'seo' => $this->seo->make(['title' => 'Certificates and registrations', 'description' => 'Company registrations, food safety certification and trade licences held by SANDARA Aung Co., Limited.']),
            'certificates' => Certificate::query()->active()->ordered()->with('office:id,name,country')->get()
                ->map(fn ($c) => [
                    'id' => $c->id, 'title' => $c->title, 'issuer' => $c->issuer, 'country' => $c->country,
                    'type' => $c->type, 'typeLabel' => Certificate::TYPES[$c->type] ?? $c->type,
                    'reference' => $c->reference_number, 'issuedOn' => $c->issued_on?->toDateString(),
                    'description' => $c->description, 'image' => $c->image_url, 'document' => $c->document_url,
                    'entity' => $c->office?->name,
                ]),
        ]);
    }

    public function achievements(): Response
    {
        return Inertia::render('Public/Achievements', [
            'seo' => $this->seo->make(['title' => 'Achievements and awards', 'description' => 'Awards and recognition received by SANDARA Aung Co., Limited.']),
            'achievements' => Achievement::query()->active()->orderByDesc('year')->ordered()->get()
                ->map(fn ($a) => $a->only(['id', 'title', 'year', 'awarded_by', 'description', 'image_url', 'link_url'])),
        ]);
    }

    public function globalPresence(): Response
    {
        return Inertia::render('Public/GlobalPresence', [
            'seo' => $this->seo->make(['title' => 'Global presence', 'description' => 'SANDARA Aung Co., Limited offices and the markets we serve.']),
            'offices' => Office::query()->active()->ordered()->get()->map(fn ($o) => Presenter::office($o)),
        ]);
    }

    public function gallery(): Response
    {
        return Inertia::render('Public/Gallery', [
            'seo' => $this->seo->make(['title' => 'Gallery', 'description' => 'Photographs of SANDARA Aung Co., Limited products, processing facilities, offices and events.']),
            'items' => GalleryItem::query()->active()->ordered()->get()
                ->map(fn ($g) => ['id' => $g->id, 'title' => $g->title, 'caption' => $g->caption, 'category' => $g->category, 'url' => $g->image_url]),
            'categories' => collect(GalleryItem::CATEGORIES)->map(fn ($label, $value) => compact('value', 'label'))->values(),
        ]);
    }

    public function brandGuidelines(): Response
    {
        return $this->simple('brand-guidelines', 'Public/BrandGuidelines');
    }


    /** Legal pages and pages added in the admin; about and brand guidelines have their own routes. */
    public function show(string $slug): Response
    {
        abort_if(in_array($slug, ['about', 'brand-guidelines'], true) || in_array($slug, Page::RESERVED_SLUGS, true), 404);

        return $this->simple($slug, 'Public/Legal');
    }

    public function more(): Response
    {
        return Inertia::render('Public/More', [
            'seo' => $this->seo->make(['title' => 'More', 'noindex' => true]),
        ]);
    }

    /** Attribution for the placeholder photographs (required by their Creative Commons licences). */
    public function credits(): Response
    {
        $file = public_path('images/stock/CREDITS.md');
        abort_unless(is_file($file), 404);
        $markdown = preg_replace('/^# .*\R+/', '', (string) file_get_contents($file));

        return Inertia::render('Public/Legal', [
            'seo' => $this->seo->make(['title' => 'Photo credits', 'noindex' => true]),
            'page' => ['title' => 'Photo credits', 'summary' => null, 'body' => Presenter::markdown($markdown), 'updatedAt' => null, 'attachments' => []],
        ]);
    }

    private function simple(string $slug, string $component): Response
    {
        $page = $this->page($slug);

        return Inertia::render($component, [
            'seo' => $this->seo->make(['title' => $page->seo_title ?: $page->title, 'description' => $page->seo_description ?: $page->summary]),
            'page' => $this->pagePayload($page),
        ]);
    }

    private function page(string $slug): Page
    {
        return Page::query()->where('slug', $slug)->where('is_published', true)->firstOrFail();
    }

    /** @return array<string, mixed> */
    private function pagePayload(Page $page): array
    {
        $media = app(MediaService::class);

        return [
            'title' => $page->title,
            'summary' => $page->summary,
            'body' => Presenter::markdown($page->body),
            'updatedAt' => $page->updated_at?->toDateString(),
            'attachments' => collect($page->attachments ?? [])
                ->filter(fn ($a) => filled($a['path'] ?? null))
                ->map(fn ($a) => ['label' => $a['label'] ?? basename($a['path']), 'url' => $media->url($a['path'])])
                ->values(),
        ];
    }

    /** @return array<string, mixed> */
    private function member(TeamMember $m): array
    {
        return $m->only(['id', 'name', 'alias', 'position', 'department', 'bio', 'photo_url', 'linkedin_url']);
    }
}
