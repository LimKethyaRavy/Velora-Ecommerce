<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Products;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Cloudinary\Cloudinary;
use Illuminate\Support\Facades\Log;

class ProductController extends Controller
{
    protected $table = 'products';

    public function index(Request $request)
    {
        $query = Product::with(['category', 'supplier', 'product_variant', 'product_image', 'primaryImage']);

        $request->validate([
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'category' => ['sometimes', 'string', 'max:100'],
            'gender' => ['sometimes', 'array'],
            'gender.*' => ['string', Rule::in(['women', 'men', 'unisex'])],
            'min_price' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'max_price' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'size' => ['sometimes', 'nullable', 'string', 'max:30'],
            'color' => ['sometimes', 'nullable', 'string', 'max:50'],
            'in_stock' => ['sometimes', 'boolean'],
            'on_sale' => ['sometimes', 'boolean'],
            'sort' => ['sometimes', Rule::in(['featured', 'newest', 'price-low', 'price-high'])],
            'collection' => [
                'sometimes',
                Rule::in([
                    'new-arrivals',
                    'best-sellers',
                    'trending',
                    'sale'
                ])
            ]
        ]);

        if ($request->filled('category_id')) {

            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('subcategory')) {

            $parentSlug = strtolower($request->input('category'));
            $subcategorySlug = strtolower($request->input('subcategory'));

            $query->whereHas('category', function ($categoryQuery) use ($parentSlug, $subcategorySlug) {

                $categoryQuery
                    ->where('slug', $subcategorySlug)
                    ->whereHas('parent', function ($parentQuery) use ($parentSlug) {
                        $parentQuery->where('slug', $parentSlug);
                    });
            });
        } elseif ($request->filled('category')) {

            $category = strtolower($request->input('category'));

            if (in_array($category, ['women', 'men', 'unisex', 'kids', 'accessories'], true)) {

                $query->whereHas('category', function ($categoryQuery) use ($category) {
                    $categoryQuery->where('gender', $category);
                });
            } else {

                $query->whereHas('category', function ($categoryQuery) use ($category) {
                    $categoryQuery
                        ->where('slug', $category)
                        ->orWhereHas('parent', function ($parentQuery) use ($category) {
                            $parentQuery->where('slug', $category);
                        });
                });
            }
        }

        $genders = array_values(array_intersect(
            (array) $request->input('gender', []),
            ['women', 'men', 'unisex']
        ));

        if ($genders) {
            $query->whereHas('category', function ($categoryQuery) use ($genders) {
                $categoryQuery->whereIn('gender', $genders);
            });
        }

        if ($request->filled('supplier_id')) {

            $query->where('supplier_id', $request->supplier_id);
        }

        if ($request->filled('min_price')) {
            $query->where('base_price', '>=', $request->input('min_price'));
        }

        if ($request->filled('max_price')) {
            $query->where('base_price', '<=', $request->input('max_price'));
        }

        $size = $request->input('size');
        $color = $request->input('color');
        $inStock = $request->boolean('in_stock');

        if ($size || $color || $inStock) {
            $query->whereHas('product_variant', function ($variantQuery) use ($size, $color, $inStock) {
                if ($size) {
                    $variantQuery->where('size', $size);
                }

                if ($color) {
                    $variantQuery->where('color', $color);
                }

                if ($inStock) {
                    $variantQuery->where('stock_quantity', '>', 0);
                }
            });
        }

        if ($request->boolean('on_sale')) {
            $query->whereJsonContains('tags', 'sale');
        }


        if ($request->boolean('best_seller')) {
            $query->whereJsonContains('tags', 'best_seller');
        }


        if ($request->boolean('trending')) {
            $query->whereJsonContains('tags', 'trending');
        }

        if ($request->filled('search')) {

            $query->where('name', 'like', '%' . $request->search . '%');
        }

        if ($request->filled('tag')) {
            $query->whereJsonContains('tags', $request->input('tag'));
        }

        if ($request->boolean('new_arrival')) {

            $query->where('created_at', '>=', now()->subDays(14));
        }

        switch ($request->input('sort', 'featured')) {
            case 'newest':
                $query->orderByDesc('created_at')->orderByDesc('id');
                break;
            case 'price-low':
                $query->orderBy('base_price')->orderBy('id');
                break;
            case 'price-high':
                $query->orderByDesc('base_price')->orderByDesc('id');
                break;
            default:
                $query->orderBy('id');
                break;
        }

        $collection = $request->input('collection');

        switch ($collection) {
            case 'new-arrivals':
                $query->where('created_at', '>=', now()->subDay(14));
                break;
            case 'sale':
                $query->whereJsonContains('tags', 'sale');
                break;
            case 'best-sellers':
                $query->whereJsonContains('tags', 'best_seller');
                break;
            case 'trending':
                $query->whereJsonContains('tags', 'trending');
                break;
        }



        $prodcut = $query->paginate((int) $request->input('per_page', 10));

        return response()->json([
            'success' => true,
            'data' => $prodcut
        ]);
    }


    public function store(Request $request)
    {
        $this->decodeTagsInput($request);

        $requestedVariants = $request->input('product_variants', []);
        $variantIndexes = is_array($requestedVariants)
            ? array_keys($requestedVariants)
            : [];

        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'supplier_id' => 'required|exists:suppliers,id',
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:155',
            'description' => 'required|string|max:655',
            'base_price' => 'required|numeric|min:0',
            'is_active' => 'boolean',

            'product_variants' => 'nullable|array',
            'product_variants.*.sku' => 'required|string|max:155',
            'product_variants.*.size' => 'required|string|max:10',
            'product_variants.*.color' => 'required|string|max:50',
            'product_variants.*.price' => 'required|numeric|min:0',
            'product_variants.*.stock_quantity' => 'required|integer|min:0',

            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            'image_variant_indexes' => 'nullable|array',
            'image_variant_indexes.*' => [
                'nullable',
                'integer',
                Rule::in($variantIndexes),
            ],
        ]);

        $uploadedPaths = [];

        try {

            $cloundinary = new Cloudinary();

            $product = DB::transaction(function () use (
                $validated,
                $request,
                $cloundinary,
                &$uploadedPaths
            ) {

                $variants = $validated['product_variants'] ?? [];
                unset(
                    $validated['product_variants'],
                    $validated['images'],
                    $validated['image_variant_indexes']
                );

                $product = Product::create($validated);

                if (!empty($variants)) {

                    $createdVariants = $product->product_variant()->createMany(
                        $variants
                    );
                } else {
                    $createdVariants = collect();
                }

                if ($request->hasFile('images')) {

                    foreach ($request->file('images') as $index => $image) {
                        $variantIndex = $request->input(
                            "image_variant_indexes.{$index}"
                        );
                        $variant = $variantIndex === null
                            ? null
                            : $createdVariants->values()->get((int) $variantIndex);

                        $uploadedFile = $cloundinary->uploadApi()->upload($image->getRealPath(), [
                            'folder' => 'velora-ecommerce/products'
                        ]);

                        $uploadedPaths[] = $uploadedFile['public_id'];

                        $product->product_image()->create([
                            'variant_id' => $variant?->id,
                            'image_url' => $uploadedFile['secure_url'],
                            'is_primary' => $index === 0,
                            'cloudinary_id' => $uploadedFile['public_id']
                        ]);
                    }
                }

                return $product;
            });
        } catch (Exception $e) {

            foreach ($uploadedPaths as $publicId) {
                try {

                    $cloundinary->uploadApi()->destroy($publicId);
                } catch (\Throwable $cleanupError) {


                    Log::error('Cloundinary failed', [
                        'public_id' => $publicId,
                        'error' => $cleanupError->getMessage()
                    ]);
                }
            }

            Log::error('Product creation failed', [
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to create product'
            ], 500);
        }


        $product->load([
            'category',
            'supplier',
            'product_variant',
            'product_image',
            'primaryImage'
        ]);


        return response()->json([
            'success' => true,
            'message' => 'Product created successfully',
            'data' => $product
        ], 201);
    }


    public function show(string $id)
    {
        $prodcut = Product::with([
            'category',
            'supplier',
            'product_variant',
            'product_image',
            'primaryImage',
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $prodcut
        ]);
    }

    public function update(Request $request, string $id)
    {
        $prodcut = Product::findOrFail($id);
        $this->decodeTagsInput($request);

        $requestedVariants = $request->input('product_variants', []);
        $variantIndexes = is_array($requestedVariants)
            ? array_keys($requestedVariants)
            : [];

        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'supplier_id' => 'required|exists:suppliers,id',
            'name' => 'required|string|max:255',

            'slug' => [
                'required',
                'string',
                'max:155',
                Rule::unique('products', 'slug')->ignore($prodcut->id)
            ],

            'description' => 'required|string|max:655',
            'base_price' => 'required|numeric|min:0',
            'is_active' => 'boolean',

            'product_variants' => 'nullable|array',

            'product_variants.*.id' => [
                'sometimes',
                'integer',
                Rule::exists('product_variants', 'id')
                    ->where('product_id', $prodcut->id),
            ],

            'product_variants.*.sku' => 'required|string|max:155',
            'product_variants.*.size' => 'required|string|max:10',
            'product_variants.*.color' => 'required|string|max:50',
            'product_variants.*.price' => 'required|numeric|min:0',
            'product_variants.*.stock_quantity' => 'required|integer|min:0',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            'image_variant_indexes' => 'nullable|array',
            'image_variant_indexes.*' => [
                'nullable',
                'integer',
                Rule::in($variantIndexes),
            ],
            'removed_image_ids' => 'nullable|array',
            'removed_image_ids.*' => [
                'integer',
                Rule::exists('product_images', 'id')
                    ->where('product_id', $prodcut->id),
            ],
            'primary_image_id' => [
                'nullable',
                'integer',
                Rule::exists('product_images', 'id')
                    ->where('product_id', $prodcut->id),
            ],
        ]);

        $uploadedPaths = [];
        $deletedImagePaths = [];
        $cloundinary = new Cloudinary();

        try {

            DB::transaction(function () use (
                $request,
                $prodcut,
                $validated,
                $cloundinary,
                &$uploadedPaths,
                &$deletedImagePaths
            ) {



                $variants = $validated['product_variants'] ?? [];

                $productData = $validated;
                $productData['tags'] = $validated['tags'] ?? $prodcut->tags ?? [];

                unset(
                    $productData['product_variants'],
                    $productData['images'],
                    $productData['image_variant_indexes'],
                    $productData['removed_image_ids'],
                    $productData['primary_image_id']
                );



                $prodcut->update($productData);



                $variantIdsByIndex = [];
                foreach ($variants as $variantIndex => $variantData) {

                    if (isset($variantData['id'])) {

                        $variantId = $variantData['id'];

                        unset($variantData['id']);

                        $prodcut->product_variant()
                            ->where('id', $variantId)
                            ->update($variantData);
                    } else {

                        $variant = $prodcut->product_variant()
                            ->create($variantData);
                        $variantId = $variant->id;
                    }

                    $variantIdsByIndex[$variantIndex] = $variantId;
                }

                $removedImageIds = $validated['removed_image_ids'] ?? [];
                if (!empty($removedImageIds)) {
                    $imagesToDelete = $prodcut->product_image()
                        ->whereIn('id', $removedImageIds)
                        ->get();

                    foreach ($imagesToDelete as $imageToDelete) {
                        if ($imageToDelete->cloudinary_id) {
                            $deletedImagePaths[] = $imageToDelete->cloudinary_id;
                        }
                    }

                    $prodcut->product_image()
                        ->whereIn('id', $removedImageIds)
                        ->delete();
                }

                $remainingImages = $prodcut->product_image()->orderBy('id')->get();
                $requestedPrimaryId = $validated['primary_image_id'] ?? null;
                $remainingPrimaryId = $remainingImages->contains(
                    'id',
                    $requestedPrimaryId
                )
                    ? (int) $requestedPrimaryId
                    : $remainingImages->first()?->id;

                $prodcut->product_image()->update(['is_primary' => false]);
                if ($remainingPrimaryId) {
                    $prodcut->product_image()
                        ->where('id', $remainingPrimaryId)
                        ->update(['is_primary' => true]);
                }

                $cloundinary = new Cloudinary();


                if ($request->hasFile('images')) {

                    $hasPrimaryImage = (bool) $remainingPrimaryId;
                    foreach ($request->file('images') as $index => $image) {
                        $variantIndex = $request->input(
                            "image_variant_indexes.{$index}"
                        );
                        $variantId = $variantIndex === null
                            ? null
                            : ($variantIdsByIndex[$variantIndex] ?? null);

                        $uploadedFile = $cloundinary->uploadApi()->upload(
                            $image->getRealPath(),
                            [
                                'folder' => 'velora-ecommerce/products'
                            ]
                        );

                        $publicId = $uploadedFile['public_id'];

                        $uploadedPaths[] = $publicId;

                        $prodcut->product_image()->create([
                            'variant_id' => $variantId,
                            'image_url' => $uploadedFile['secure_url'],
                            'is_primary' => !$hasPrimaryImage,
                            'cloudinary_id' => $publicId
                        ]);

                        $hasPrimaryImage = true;
                    }
                }
            });

            foreach ($deletedImagePaths as $publicId) {
                try {
                    $cloundinary->uploadApi()->destroy($publicId);
                } catch (\Throwable $cleanupError) {
                    Log::error('Cloudinary image removal failed', [
                        'public_id' => $publicId,
                        'error' => $cleanupError->getMessage(),
                    ]);
                }
            }

            $prodcut->load([
                'category',
                'supplier',
                'product_variant',
                'product_image',
                'primaryImage'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Product updated successfully',
                'data' => $prodcut
            ], 200);
        } catch (\Throwable $e) {


            foreach ($uploadedPaths as $path) {
                try {
                    $cloundinary->uploadApi()->destroy($path);
                } catch (\Throwable $cleanupError) {
                    report($cleanupError);
                }
            }

            report($e);

            return response()->json([
                'success' => false,
                'message' => 'Failed to update product'
            ], 500);
        }
    }

    private function decodeTagsInput(Request $request): void
    {
        $tags = $request->input('tags');
        if (!is_string($tags)) {
            return;
        }

        $decodedTags = json_decode($tags, true);
        if (json_last_error() === JSON_ERROR_NONE && is_array($decodedTags)) {
            $request->merge(['tags' => $decodedTags]);
        }
    }


    public function destroy(string $id)
    {
        $prodcut = Product::findOrFail($id);

        if ($prodcut->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete active prodcut',

            ], 422);
        }

        $cloundinary = new Cloudinary();

        try {

            DB::transaction(function () use ($prodcut, $cloundinary) {

                foreach ($prodcut->product_image as $image) {
                    try {
                        $cloundinary->uploadApi()->destroy($image->cloudinary_id);
                    } catch (\Throwable $cleanupError) {
                        report($cleanupError);
                    }
                }

                $prodcut->product_image()->delete();
                $prodcut->product_variant()->delete();
                $prodcut->delete();
            });
        } catch (\Throwable $e) {

            report($e);

            return response()->json([
                'success' => false,
                'message' => 'Failed to delete product'
            ], 500);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product delete successfully'
        ]);
    }
}
