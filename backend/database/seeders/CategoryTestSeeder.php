<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CategoryTestSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        $parents = [
            'men' => [
                'name' => 'Men',
                'gender' => 'men',
            ],
            'women' => [
                'name' => 'Women',
                'gender' => 'women',
            ],
            'unisex' => [
                'name' => 'Unisex',
                'gender' => 'unisex',
            ],
            'kids' => [
                'name' => 'Kids',
                'gender' => 'unisex',
            ],
            'accessories' => [
                'name' => 'Accessories',
                'gender' => 'unisex',
            ],
        ];

        $parentIds = [];

        foreach ($parents as $key => $parent) {
            $parentIds[$key] = DB::table('categories')->insertGetId([
                'parent_id' => null,
                'name' => $parent['name'],
                'slug' => strtolower($parent['name']),
                'gender' => $parent['gender'],
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        } 

      
        $categories = [

            'men' => [
                ['T-Shirts', 't-shirts'],
                ['Shirts', 'shirts'],
                ['Jeans', 'jeans'],
                ['Trousers', 'trousers'],
                ['Shorts', 'shorts'],
                ['Hoodies & Sweatshirts', 'hoodies-sweatshirts'],
                ['Jackets & Coats', 'jackets-coats'],
                ['Suits & Blazers', 'suits-blazers'],
                ['Activewear', 'activewear'],
            ],

            'women' => [
                ['Dresses', 'dresses'],
                ['Tops & Blouses', 'tops-blouses'],
                ['Jeans', 'women-jeans'],
                ['Trousers', 'women-trousers'],
                ['Skirts', 'skirts'],
                ['Shorts', 'women-shorts'],
                ['Knitwear', 'knitwear'],
                ['Jackets & Coats', 'women-jackets-coats'],
                ['Activewear', 'women-activewear'],
            ],

            'unisex' => [
                ['Basic Tees', 'basic-tees'],
                ['Hoodies', 'unisex-hoodies'],
                ['Sweatshirts', 'sweatshirts'],
                ['Sneakers', 'sneakers'],
                ['Caps', 'caps'],
                ['Socks', 'socks'],
                ['Backpacks', 'backpacks'],
                ['Watches', 'unisex-watches'],
                ['Sunglasses', 'unisex-sunglasses'],
            ],

            'kids' => [
                ['Boys Clothing', 'boys-clothing'],
                ['Girls Clothing', 'girls-clothing'],
                ['Baby Clothing', 'baby-clothing'],
                ['Kids T-Shirts', 'kids-t-shirts'],
                ['Kids Dresses', 'kids-dresses'],
                ['Kids Jeans', 'kids-jeans'],
                ['Kids Shoes', 'kids-shoes'],
                ['Schoolwear', 'schoolwear'],
                ['Kids Accessories', 'kids-accessories'],
            ],

            'accessories' => [
                ['Bags', 'bags'],
                ['Wallets', 'wallets'],
                ['Belts', 'belts'],
                ['Hats', 'hats'],
                ['Jewelry', 'jewelry'],
                ['Scarves', 'scarves'],
                ['Sunglasses', 'sunglasses'],
                ['Watches', 'watches'],
                ['Hair Accessories', 'hair-accessories'],
            ],
        ];

        foreach ($categories as $parentKey => $items) {

            $rows = [];

            foreach ($items as $item) {
                $rows[] = [
                    'parent_id' => $parentIds[$parentKey],
                    'name' => $item[0],
                    'slug' => $item[1],
                    'gender' => $parents[$parentKey]['gender'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            DB::table('categories')->insert($rows);
        }

        $this->command->info('50 categories created successfully!');
    }
}
