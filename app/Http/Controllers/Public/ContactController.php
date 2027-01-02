<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Office;
use App\Models\Product;
use App\Services\SeoService;
use App\Support\Presenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function __construct(private SeoService $seo) {}

    public function contact(Request $request): Response
    {
        $type = in_array($request->query('type'), ['callback', 'contact'], true) ? $request->query('type') : 'contact';

        return Inertia::render('Public/Contact', [
            'seo' => $this->seo->make(['title' => 'Contact us', 'description' => 'Contact SANDARA Aung Co., Limited: send a message or request a callback, and our sales team will reply within one to two business days.']),
            'offices' => Office::query()->active()->ordered()->get()->map(fn ($o) => Presenter::office($o)),
            'initialType' => $type,
        ]);
    }

    public function quote(Request $request): Response
    {
        $product = null;
        if ($slug = $request->query('product')) {
            $product = Product::query()->active()->where('slug', (string) $slug)->with(['primaryImage', 'category:id,name,slug,icon'])->first();
        }

        return Inertia::render('Public/Quote', [
            'seo' => $this->seo->make(['title' => 'Request a quote', 'description' => 'Request a quotation for grains, spices, areca nuts, seafood or packaged foods from SANDARA Aung Co., Limited. We reply within one to two business days.', 'noindex' => (bool) $product]),
            'product' => $product ? Presenter::productCard($product) : null,
            // Every listed product, grouped by category, for the product dropdown.
            'productGroups' => Category::query()->active()->ordered()
                ->with(['products' => fn ($q) => $q->active()->ordered()->select(['id', 'name', 'category_id'])])
                ->get(['id', 'name'])
                ->filter(fn ($c) => $c->products->isNotEmpty())
                ->map(fn ($c) => ['label' => $c->name, 'options' => $c->products->map(fn ($p) => ['id' => $p->id, 'name' => $p->name])->values()])
                ->values(),
        ]);
    }
}
