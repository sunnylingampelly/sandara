<?php

use App\Models\Category;
use App\Models\Product;
use App\Services\SettingsService;
use Database\Seeders\ProductCopy;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Brings existing sites in line with the company description: international merchant
 * trading; categories named as the company names them; areca nuts (betel nuts) added.
 * Text is only replaced while it still matches the original default, so admin edits are kept.
 */
return new class extends Migration
{
    private const CATEGORIES = [
        'grains-and-pulses' => ['Grains and pulses', 'Grains and agricultural commodities',
            'Rice, beans, lentils and other staple grains supplied in bulk for wholesale and food manufacturing.',
            'Rice, pulses, maize and other staple commodities, sourced and graded for bulk supply to importers and food manufacturers.'],
        'spices-and-herbs' => ['Spices and herbs', 'Spices and food ingredients',
            'Whole and ground spices and dried herbs, cleaned, graded and packed to buyer specification.',
            'Whole and ground spices and food ingredients, cleaned, graded and packed to buyer specification.'],
        'seafood' => ['Seafood', 'Seafood and marine products',
            'Frozen and dried fish and shrimp, sorted by size and shipped under temperature control where needed.',
            'Frozen and dried fish, shrimp and other marine products, sorted by size and shipped under temperature control where needed.'],
        'processed-foods' => ['Processed foods', 'Packaged and processed foods',
            'Fried, pickled and packaged foods for retail and food service.',
            'Fried, pickled and packaged food products for retail, food service and distribution.'],
    ];

    private const ARECA_PRODUCTS = ['Whole Dried Areca Nuts', 'Split Areca Nuts', 'Sliced Areca Nuts'];

    private const OLD_ABOUT_SUMMARY = 'SANDARA Aung Co., Limited is a Hong Kong agricultural trading and food supply company serving wholesale buyers, distributors and food businesses around the world.';

    private const ABOUT_SUMMARY = 'Based in Hong Kong, SANDARA Aung Co., Limited is an international merchant trading company specialising in the sourcing, quality grading, procurement and global shipment of agricultural commodities and food products.';

    private const ABOUT_BLOCK = <<<'MD'
## Who we are

Based in Hong Kong, SANDARA Aung Co., Limited is an international merchant trading company specialising in the sourcing, quality grading, procurement and global shipment of agricultural commodities and food products. Our registered office is in Sheung Wan.

We connect reliable producers and suppliers with international importers, wholesalers, distributors and food manufacturers.

## What we supply

- Grains and agricultural commodities
- Spices and food ingredients
- Areca nuts (betel nuts)
- Seafood and marine products
- Packaged and processed food products

## What we do

- **Sourcing and procurement** from reliable producers and suppliers
- **Quality grading**: cleaning, grading and packing to agreed specifications
- **Global shipment**: export documents, logistics and shipping coordination to your port
- **Long-term supply** partnerships with importers, distributors and food manufacturers

## Our focus

- **Quality assurance** on every lot we ship
- **Competitive sourcing** across our network of producers and suppliers
- **Efficient logistics** from origin to your destination port
- **Dependable trade solutions** with clear terms and one accountable team
MD;

    private const OLD_BRAND_TABLE = "| Forest green | #1B4332 |\n| Leaf green | #40916C |\n| Harvest gold | #D4A843 |\n| Cream | #F8F7F2 |";

    private const BRAND_TABLE = <<<'MD'
| Logo green | #037201 |
| Logo red | #FB0100 |
| Forest green | #123F20 |
| Harvest gold | #D4A843 |
| Cream | #F8F7F2 |
MD;

    public function up(): void
    {
        foreach (self::CATEGORIES as $slug => [$oldName, $name, $oldSummary, $summary]) {
            DB::table('categories')->where('slug', $slug)->where('name', $oldName)->update(['name' => $name]);
            DB::table('categories')->where('slug', $slug)->where('summary', $oldSummary)->update(['summary' => $summary]);
        }

        $this->addArecaNuts();
        ProductCopy::fillEmpty();
        $this->updateSettings();
        $this->updatePages();

        foreach (['site-settings', 'site-nav', 'sitemap.xml'] as $key) {
            Cache::forget($key);
        }
    }

    private function addArecaNuts(): void
    {
        // Only for sites that already hold the seeded catalogue; a fresh install gets areca nuts from the seeder.
        if (Category::query()->where('slug', 'areca-nuts')->exists() || ! Category::query()->where('slug', 'grains-and-pulses')->exists()) {
            return;
        }

        // Seeded order was grains, spices, nuts, seafood, processed. If untouched, place areca
        // nuts third and move nuts, seeds and dried fruit to the end; otherwise add it last.
        $order = DB::table('categories')->pluck('sort_order', 'slug');
        $untouched = (string) ($order['nuts-seeds-and-dried-fruit'] ?? '') === '2' && (string) ($order['seafood'] ?? '') === '3' && (string) ($order['processed-foods'] ?? '') === '4';
        if ($untouched) {
            DB::table('categories')->where('slug', 'seafood')->update(['sort_order' => 3]);
            DB::table('categories')->where('slug', 'processed-foods')->update(['sort_order' => 4]);
            DB::table('categories')->where('slug', 'nuts-seeds-and-dried-fruit')->update(['sort_order' => 5]);
        }

        $category = Category::query()->create([
            'name' => 'Areca nuts (betel nuts)',
            'slug' => 'areca-nuts',
            'summary' => 'Whole, split and sliced areca nuts, dried and graded for importers and wholesalers, subject to destination import rules.',
            'icon' => 'nut',
            'image_path' => '/images/stock/areca-nuts.jpg',
            'sort_order' => $untouched ? 2 : ((int) DB::table('categories')->max('sort_order')) + 1,
            'is_active' => true,
        ]);

        foreach (self::ARECA_PRODUCTS as $i => $name) {
            $slug = \Illuminate\Support\Str::slug($name);
            if (Product::query()->where('slug', $slug)->exists()) {
                continue;
            }
            $product = Product::query()->create([
                'name' => $name,
                'slug' => $slug,
                'category_id' => $category->id,
                'is_featured' => $i === 0,
                'is_active' => true,
                'sort_order' => $i,
            ]);
            if (is_file(public_path("images/products/{$slug}.jpg"))) {
                $product->images()->create(['path' => "/images/products/{$slug}.jpg", 'alt' => $name, 'sort_order' => 0]);
            }
        }
    }

    private function updateSettings(): void
    {
        $updates = [
            'tagline' => [SettingsService::TAGLINE, 'Agricultural trading from Hong Kong'],
            'hero_title' => [SettingsService::HERO_TITLE, 'Agricultural commodities, supplied at scale'],
            'hero_subtitle' => [SettingsService::HERO_SUBTITLE, 'From Hong Kong, SANDARA Aung Co., Limited sources, grades and ships grains, spices, nuts, seafood and packaged foods for importers, distributors and food manufacturers worldwide.'],
            'default_description' => [SettingsService::DESCRIPTION, 'SANDARA Aung Co., Limited is a Hong Kong agricultural trading company. Browse grains, pulses, spices, nuts, seafood and processed foods, and request a quotation for international delivery.'],
        ];

        foreach ($updates as $key => [$value, $old]) {
            DB::table('settings')->where('key', $key)
                ->where(fn ($q) => $q->whereNull('value')->orWhereIn('value', ['', $old]))
                ->update(['value' => $value, 'updated_at' => now()]);
        }
    }

    private function updatePages(): void
    {
        $about = DB::table('pages')->where('slug', 'about')->first();
        if ($about) {
            $body = str_replace("\r\n", "\n", (string) $about->body);
            $start = strpos($body, '## Who we are');
            $end = strpos($body, '## How we work');
            // Replace the opening sections only if they are still the seeded wording.
            if ($start !== false && $end !== false && str_contains(substr($body, $start, $end - $start), 'is a trading company registered in Hong Kong')) {
                $body = substr($body, 0, $start).self::ABOUT_BLOCK."\n\n".substr($body, $end);
            }
            DB::table('pages')->where('id', $about->id)->update([
                'summary' => $about->summary === self::OLD_ABOUT_SUMMARY ? self::ABOUT_SUMMARY : $about->summary,
                'body' => $body,
            ]);
        }

        $brand = DB::table('pages')->where('slug', 'brand-guidelines')->first();
        if ($brand) {
            DB::table('pages')->where('id', $brand->id)->update([
                'body' => str_replace(self::OLD_BRAND_TABLE, self::BRAND_TABLE, str_replace("\r\n", "\n", (string) $brand->body)),
            ]);
        }
    }

    public function down(): void
    {
        // Content change only.
    }
};
