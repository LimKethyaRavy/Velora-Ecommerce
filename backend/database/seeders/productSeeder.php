<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\Product_image;
use App\Models\Product_Variant;
use App\Models\Suppliers;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

class productSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {

        
        $categories = DB::table('categories')
            ->pluck('id', 'slug');

        $suppliers = DB::table('suppliers')
            ->where('is_active', true)
            ->orderBy('id')
            ->pluck('id')
            ->values();

        if ($suppliers->isEmpty()) {
            throw new RuntimeException('No active suppliers found.');
        }

        $catalog = [

            // MEN - 20 PRODUCTS
            ['Classic Heavyweight Cotton Tee', 't-shirts', 24.99],
            ['Essential Crew Neck T-Shirt', 't-shirts', 19.99],
            ['Premium Oversized Graphic Tee', 't-shirts', 29.99],
            ['Oxford Button Down Shirt', 'shirts', 39.99],
            ['Slim Fit Poplin Shirt', 'shirts', 34.99],
            ['Linen Casual Shirt', 'shirts', 42.99],
            ['Vintage Straight Leg Jeans', 'jeans', 54.99],
            ['Slim Tapered Denim Jeans', 'jeans', 59.99],
            ['Classic Chino Trousers', 'trousers', 44.99],
            ['Tailored Formal Trousers', 'trousers', 49.99],
            ['Relaxed Fit Cargo Shorts', 'shorts', 32.99],
            ['Classic Denim Shorts', 'shorts', 29.99],
            ['Essential Pullover Hoodie', 'hoodies-sweatshirts', 49.99],
            ['Heavyweight Zip Up Hoodie', 'hoodies-sweatshirts', 59.99],
            ['Minimal Bomber Jacket', 'jackets-coats', 79.99],
            ['Water Resistant Field Jacket', 'jackets-coats', 89.99],
            ['Modern Slim Fit Blazer', 'suits-blazers', 109.99],
            ['Classic Two Piece Suit Jacket', 'suits-blazers', 139.99],
            ['Performance Training T-Shirt', 'activewear', 27.99],
            ['Athletic Track Pants', 'activewear', 39.99],

            // WOMEN - 20 PRODUCTS
            ['Elegant Satin Midi Dress', 'dresses', 69.99],
            ['Floral Summer Maxi Dress', 'dresses', 59.99],
            ['Classic Black Mini Dress', 'dresses', 49.99],
            ['Linen Button Front Blouse', 'tops-blouses', 39.99],
            ['Ribbed Fitted Tank Top', 'tops-blouses', 19.99],
            ['Elegant Puff Sleeve Top', 'tops-blouses', 34.99],
            ['High Waist Straight Jeans', 'women-jeans', 54.99],
            ['Wide Leg Denim Jeans', 'women-jeans', 59.99],
            ['Tailored Wide Leg Trousers', 'women-trousers', 49.99],
            ['Relaxed Linen Trousers', 'women-trousers', 44.99],
            ['Pleated A Line Midi Skirt', 'skirts', 39.99],
            ['Classic Denim Mini Skirt', 'skirts', 34.99],
            ['Soft Knit Crew Neck Sweater', 'knitwear', 54.99],
            ['Oversized Cable Knit Cardigan', 'knitwear', 64.99],
            ['Cropped Denim Jacket', 'women-jackets-coats', 69.99],
            ['Longline Wool Blend Coat', 'women-jackets-coats', 119.99],
            ['High Waist Biker Shorts', 'women-activewear', 24.99],
            ['Seamless Yoga Leggings', 'women-activewear', 39.99],
            ['Relaxed Cotton Summer Shorts', 'women-shorts', 29.99],
            ['Tailored High Waist Shorts', 'women-shorts', 34.99],

            // UNISEX - 20 PRODUCTS
            ['Everyday Essential Basic Tee', 'basic-tees', 19.99],
            ['Premium Relaxed Fit Tee', 'basic-tees', 24.99],
            ['Minimalist Heavy Cotton Tee', 'basic-tees', 27.99],
            ['Classic Unisex Pullover Hoodie', 'unisex-hoodies', 49.99],
            ['Premium Oversized Hoodie', 'unisex-hoodies', 59.99],
            ['Minimal Crewneck Sweatshirt', 'sweatshirts', 39.99],
            ['Relaxed Fit Fleece Sweatshirt', 'sweatshirts', 44.99],
            ['Retro Low Top Sneakers', 'sneakers', 69.99],
            ['Classic White Everyday Sneakers', 'sneakers', 74.99],
            ['Minimal Leather Court Sneakers', 'sneakers', 89.99],
            ['Classic Six Panel Baseball Cap', 'caps', 19.99],
            ['Embroidered Logo Cap', 'caps', 24.99],
            ['Essential Cotton Crew Socks', 'socks', 9.99],
            ['Sport Performance Ankle Socks', 'socks', 12.99],
            ['Urban Everyday Backpack', 'backpacks', 49.99],
            ['Minimalist Travel Backpack', 'backpacks', 69.99],
            ['Classic Minimal Analog Watch', 'unisex-watches', 89.99],
            ['Modern Stainless Steel Watch', 'unisex-watches', 119.99],
            ['Retro Round Frame Sunglasses', 'unisex-sunglasses', 29.99],
            ['Minimal Square Frame Sunglasses', 'unisex-sunglasses', 34.99],

            // KIDS - 20 PRODUCTS
            ['Boys Everyday Cotton Shirt', 'boys-clothing', 19.99],
            ['Boys Casual Jogger Set', 'boys-clothing', 29.99],
            ['Boys Lightweight Summer Jacket', 'boys-clothing', 34.99],
            ['Girls Floral Cotton Blouse', 'girls-clothing', 19.99],
            ['Girls Casual Two Piece Set', 'girls-clothing', 29.99],
            ['Girls Lightweight Cardigan', 'girls-clothing', 27.99],
            ['Baby Soft Cotton Bodysuit', 'baby-clothing', 14.99],
            ['Baby Cotton Sleepsuit', 'baby-clothing', 19.99],
            ['Kids Classic Graphic T-Shirt', 'kids-t-shirts', 14.99],
            ['Kids Striped Cotton T-Shirt', 'kids-t-shirts', 16.99],
            ['Girls Floral Party Dress', 'kids-dresses', 34.99],
            ['Girls Everyday Denim Dress', 'kids-dresses', 29.99],
            ['Kids Stretch Denim Jeans', 'kids-jeans', 27.99],
            ['Kids Relaxed Fit Jogger Jeans', 'kids-jeans', 29.99],
            ['Kids Lightweight Running Shoes', 'kids-shoes', 39.99],
            ['Kids Everyday Canvas Sneakers', 'kids-shoes', 34.99],
            ['Kids Classic School Shirt', 'schoolwear', 19.99],
            ['Kids School Uniform Trousers', 'schoolwear', 24.99],
            ['Kids Colorful Backpack', 'kids-accessories', 24.99],
            ['Kids Adjustable Baseball Cap', 'kids-accessories', 12.99],

            // ACCESSORIES - 20 PRODUCTS
            ['Structured Everyday Tote Bag', 'bags', 49.99],
            ['Minimal Crossbody Shoulder Bag', 'bags', 44.99],
            ['Classic Weekend Travel Duffel', 'bags', 69.99],
            ['Slim Leather Card Holder', 'wallets', 24.99],
            ['Classic Bifold Wallet', 'wallets', 34.99],
            ['Classic Genuine Leather Belt', 'belts', 29.99],
            ['Minimal Adjustable Casual Belt', 'belts', 19.99],
            ['Classic Cotton Bucket Hat', 'hats', 24.99],
            ['Minimal Wide Brim Hat', 'hats', 34.99],
            ['Minimal Gold Pendant Necklace', 'jewelry', 39.99],
            ['Classic Silver Hoop Earrings', 'jewelry', 24.99],
            ['Elegant Minimal Bracelet', 'jewelry', 29.99],
            ['Soft Lightweight Winter Scarf', 'scarves', 29.99],
            ['Classic Woven Summer Scarf', 'scarves', 24.99],
            ['Vintage Aviator Sunglasses', 'sunglasses', 34.99],
            ['Classic Cat Eye Sunglasses', 'sunglasses', 39.99],
            ['Minimal Gold Tone Watch', 'watches', 99.99],
            ['Classic Leather Strap Watch', 'watches', 109.99],
            ['Pearl Detail Hair Clip Set', 'hair-accessories', 14.99],
            ['Minimal Satin Hair Scrunchie Set', 'hair-accessories', 9.99],
        ];

        $colors = [
            'Black' => 'BLK',
            'White' => 'WHT',
            'Navy' => 'NAV',
            'Beige' => 'BEI',
            'Brown' => 'BRN',
            'Grey' => 'GRY',
        ];

        $productCount = 0;

        DB::transaction(function () use (
            $catalog,
            $categories,
            $suppliers,
            $colors,
            &$productCount
        ) {
            foreach ($catalog as $index => $item) {

                [$name, $categorySlug, $price] = $item;

                if (!isset($categories[$categorySlug])) {
                    throw new RuntimeException(
                        "Category not found: {$categorySlug}"
                    );
                }

                $productNumber = $index + 1;
                $slug = Str::slug($name);

                $categoryGroup = match (true) {
                    str_starts_with($categorySlug, 'women-'),
                    in_array($categorySlug, [
                        'dresses', 'tops-blouses',
                        'skirts', 'knitwear'
                    ]) => 'women',

                    in_array($categorySlug, [
                        't-shirts', 'shirts', 'jeans',
                        'trousers', 'shorts',
                        'hoodies-sweatshirts',
                        'jackets-coats', 'suits-blazers',
                        'activewear'
                    ]) => 'men',

                    in_array($categorySlug, [
                        'basic-tees', 'unisex-hoodies',
                        'sweatshirts', 'sneakers',
                        'caps', 'socks', 'backpacks',
                        'unisex-watches', 'unisex-sunglasses'
                    ]) => 'unisex',

                    in_array($categorySlug, [
                        'boys-clothing', 'girls-clothing',
                        'baby-clothing', 'kids-t-shirts',
                        'kids-dresses', 'kids-jeans',
                        'kids-shoes', 'schoolwear',
                        'kids-accessories'
                    ]) => 'kids',

                    default => 'accessories',
                };

                $description = "Discover the {$name}, designed for "
                    . "modern everyday style. Made with carefully "
                    . "selected materials, it combines comfort, "
                    . "quality and versatile design. A great addition "
                    . "to your {$categoryGroup} wardrobe.";

                $tags = [
                    $categoryGroup,
                    str_replace('-', ' ', $categorySlug),
                    'fashion',
                    'velora',
                    'new collection',
                ];

                $productData = [
                    'category_id' => $categories[$categorySlug],
                    'supplier_id' => $suppliers[
                        $index % $suppliers->count()
                    ],
                    'name' => $name,
                    'slug' => $slug,
                    'description' => $description,
                    'base_price' => $price,
                    'is_active' => true,
                    'tags' => json_encode($tags),
                    'created_at' => now(),
                    'updated_at' => now(),
                ];

                DB::table('products')->updateOrInsert(
                    ['slug' => $slug],
                    $productData
                );

                $productId = DB::table('products')
                    ->where('slug', $slug)
                    ->value('id');

                // Determine variant sizes
                if ($categorySlug === 'sneakers') {
                    $sizes = ['38', '39', '40', '41', '42', '43'];
                } elseif ($categorySlug === 'kids-shoes') {
                    $sizes = ['28', '29', '30', '31', '32', '33'];
                } elseif ($categorySlug === 'baby-clothing') {
                    $sizes = ['0-3M', '3-6M', '6-12M', '12-18M'];
                } elseif (str_starts_with($categorySlug, 'kids-')
                    || in_array($categorySlug, [
                        'boys-clothing',
                        'girls-clothing',
                        'schoolwear'
                    ])) {
                    $sizes = ['2Y', '4Y', '6Y', '8Y', '10Y'];
                } elseif (in_array($categorySlug, [
                    'bags', 'wallets', 'belts', 'hats',
                    'caps', 'socks', 'backpacks',
                    'unisex-watches', 'unisex-sunglasses',
                    'sunglasses', 'watches', 'jewelry',
                    'scarves', 'hair-accessories'
                ])) {
                    $sizes = ['One Size'];
                } else {
                    $sizes = ['S', 'M', 'L', 'XL'];
                }

                // Select colors
                if ($categorySlug === 'jewelry') {
                    $variantColors = ['Gold', 'Silver'];
                    $colorCodes = ['Gold' => 'GLD', 'Silver' => 'SLV'];
                } else {
                    $variantColors = ['Black', 'White'];
                    $colorCodes = $colors;
                }

                foreach ($variantColors as $color) {
                    foreach ($sizes as $size) {

                        $sku = sprintf(
                            'VEL-%03d-%s-%s',
                            $productNumber,
                            $colorCodes[$color],
                            strtoupper(str_replace(
                                [' ', '-'],
                                '',
                                $size
                            ))
                        );

                        DB::table('product_variants')->updateOrInsert(
                            ['sku' => $sku],
                            [
                                'product_id' => $productId,
                                'sku' => $sku,
                                'size' => $size,
                                'color' => $color,
                                'price' => $price,
                                'stock_quantity' => random_int(10, 60),
                                'created_at' => now(),
                                'updated_at' => now(),
                            ]
                        );
                    }
                }

                $productCount++;
            }
        });

        $this->command->info(
            "{$productCount} Velora products and their variants seeded successfully!"
        );
    }
    }

