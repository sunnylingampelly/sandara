<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Sample catalogue so every page has content during development and review. It is generic
 * agro trade data, not Sandara's confirmed product list: replace it from the admin before launch.
 * Origin, brand, packaging and specifications are left empty on purpose.
 */
class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = [
            ['name' => 'Grains and agricultural commodities', 'slug' => 'grains-and-pulses', 'icon' => 'wheat',
                'summary' => 'Rice, pulses, maize and other staple commodities, sourced and graded for bulk supply to importers and food manufacturers.',
                'featured' => ['Green Mung Beans', 'Long Grain White Rice'],
                'products' => ['Long Grain White Rice', 'Parboiled Rice', 'Green Mung Beans', 'Black Matpe', 'Red Kidney Beans', 'Chickpeas', 'Yellow Maize']],
            ['name' => 'Spices and food ingredients', 'slug' => 'spices-and-herbs', 'icon' => 'leaf',
                'summary' => 'Whole and ground spices and food ingredients, cleaned, graded and packed to buyer specification.',
                'featured' => ['Black Pepper', 'Dried Ginger Slices'],
                'products' => ['Black Pepper', 'Dried Ginger Slices', 'Turmeric Powder', 'Dried Red Chilli', 'Cumin Seeds', 'Cinnamon Sticks', 'Star Anise']],
            ['name' => 'Areca nuts (betel nuts)', 'slug' => 'areca-nuts', 'icon' => 'nut',
                'summary' => 'Whole, split and sliced areca nuts, dried and graded for importers and wholesalers, subject to destination import rules.',
                'featured' => ['Whole Dried Areca Nuts'],
                'products' => ['Whole Dried Areca Nuts', 'Split Areca Nuts', 'Sliced Areca Nuts']],
            ['name' => 'Seafood and marine products', 'slug' => 'seafood', 'icon' => 'fish',
                'summary' => 'Frozen and dried fish, shrimp and other marine products, sorted by size and shipped under temperature control where needed.',
                'featured' => ['Frozen Shrimp'],
                'products' => ['Frozen Shrimp', 'Frozen Fish Fillets', 'Dried Shrimp', 'Dried Anchovy']],
            ['name' => 'Packaged and processed foods', 'slug' => 'processed-foods', 'icon' => 'package',
                'summary' => 'Fried, pickled and packaged food products for retail, food service and distribution.',
                'featured' => ['Fried Garlic'],
                'products' => ['Fried Garlic', 'Fried Onion', 'Mango Pickle', 'Chilli Paste']],
            ['name' => 'Nuts, seeds and dried fruit', 'slug' => 'nuts-seeds-and-dried-fruit', 'icon' => 'sprout',
                'summary' => 'Oilseeds, edible nuts and dried fruit for processors, packers and distributors.',
                'featured' => ['White Sesame Seeds', 'Cashew Kernels'],
                'products' => ['White Sesame Seeds', 'Black Sesame Seeds', 'Cashew Kernels', 'Raw Peanuts', 'Dried Tamarind', 'Raisins']],
        ];

        foreach ($catalog as $c => $group) {
            $category = Category::query()->updateOrCreate(['slug' => $group['slug']], [
                'name' => $group['name'], 'summary' => $group['summary'], 'icon' => $group['icon'], 'sort_order' => $c, 'is_active' => true,
                // Placeholder photo (public/images/stock, see CREDITS.md) until Sandara uploads its own.
                'image_path' => '/images/stock/'.$group['slug'].'.jpg',
            ]);

            foreach ($group['products'] as $p => $name) {
                $product = Product::query()->updateOrCreate(['slug' => Str::slug($name)], [
                    'name' => $name,
                    'category_id' => $category->id,
                    'is_featured' => in_array($name, $group['featured'], true),
                    'is_active' => true,
                    'sort_order' => $p,
                ]);

                // Placeholder photo (public/images/products, credited in CREDITS.md) until Sandara uploads its own.
                if (is_file(public_path("images/products/{$product->slug}.jpg")) && ! $product->images()->exists()) {
                    $product->images()->create(['path' => "/images/products/{$product->slug}.jpg", 'alt' => $name, 'sort_order' => 0]);
                }
            }
        }

        // Starting product descriptions (database/data/product-copy.php); fills empty fields only.
        ProductCopy::fillEmpty();
    }
}
