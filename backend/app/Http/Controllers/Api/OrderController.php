<?php

namespace App\Http\Controllers\Api;

use App\Events\OrderCreated;
use App\Http\Controllers\Controller;
use App\Models\Orders;
use App\Models\Product_Variant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use App\Models\Payments;
class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $orders = Orders::where('user_id', $request->user()->id)
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->string('status'));
            })
            ->with(['orderItem.variants', 'latestpayments'])
            ->latest()
            ->paginate(15);

        return response()->json([
            'data' => $orders,
        ]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $order = Orders::where('user_id', $request->user()->id)
            ->with(['orderItem.variants', 'latestpayments'])
            ->findOrFail($id);

        return response()->json([
            'data' => $order,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'shipping_address' => ['required', 'array'],

            'shipping_address.full_name' => ['required', 'string', 'max:255'],
            'shipping_address.email' => ['required', 'email', 'max:255'],
            'shipping_address.phone_number' => ['required', 'string', 'max:30'],
            'shipping_address.province' => ['required', 'string', 'max:100'],
            'shipping_address.district' => ['required', 'string', 'max:100'],
            'shipping_address.address' => ['required', 'string', 'max:500'],
            'shipping_address.delivery_note' => ['nullable', 'string', 'max:500'],

            'payment_method' => ['required', 'in:bakong_khqr,cash_on_delivery'],

            'items' => ['required', 'array', 'min:1'],
            'items.*.product_variant_id' => [
                'required',
                'integer',
                'exists:product_variants,id',
            ],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        $requestedQuantities = [];

        foreach ($validated['items'] as $item) {
            $variantId = (int) $item['product_variant_id'];
            $requestedQuantities[$variantId] = ($requestedQuantities[$variantId] ?? 0) + (int) $item['quantity'];
        }

        ksort($requestedQuantities);

        $order = DB::transaction(function () use ($request, $validated, $requestedQuantities) {
            $totalAmount = 0;
            $lineItems = [];

            foreach ($requestedQuantities as $variantId => $quantity) {
                $variant = Product_Variant::lockForUpdate()->findOrFail($variantId);

                if ($variant->stock_quantity < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => ["Insufficient stock for variant #{$variant->id} ({$variant->stock_quantity} available)."],
                    ]);
                }

                $unitPrice = (float) $variant->price;

                $totalAmount += $unitPrice * $quantity;

                $lineItems[] = [
                    'product_variant_id' => $variant->id,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                ];

                $variant->decrement('stock_quantity', $quantity);
            }

            $subtotal = $totalAmount;

            $deliveryFee = $subtotal >= 100 ? 0 : 2;

            $totalAmount = $subtotal + $deliveryFee;


            $order = Orders::create([
                'user_id' => $request->user()->id,
                'total_amount' => $totalAmount,
                'delivery_fee' => $deliveryFee,
                'status' => 'pending',
                'payment_status' => 'pending',
                'shipping_address' => $validated['shipping_address'],
            ]);

            $order->orderItem()->createMany($lineItems);

            Payments::create([
                'order_id' => $order->id,
                'amount' => $totalAmount,
                'currency' => 'usd',
                'payment_method' => $validated['payment_method'],
                'payment_status' => 'pending'
            ]);

            return $order;
        });

        event(new OrderCreated($order));

        return response()->json([
            'message' => 'Order created successfully.',
            'data' => $order->load(['orderItem.variants', 'latestpayments']),
        ], 201);
    }

    public function cancel(Request $request, int $id): JsonResponse
    {
        $order = DB::transaction(function () use ($request, $id) {
            $order = Orders::where('user_id', $request->user()->id)
                ->with('orderItem')
                ->lockForUpdate()
                ->findOrFail($id);

            if (in_array($order->status, ['cancelled', 'shipped', 'delivered'], true)) {
                throw ValidationException::withMessages([
                    'status' => ["Order cannot be cancelled when status is '{$order->status}'."],
                ]);
            }

            foreach ($order->orderItem as $item) {
                $variant = Product_Variant::lockForUpdate()->find($item->product_variant_id);

                if ($variant) {
                    $variant->increment('stock_quantity', $item->quantity);
                }
            }

            $order->update([
                'status' => 'cancelled',

            ]);

            return $order;
        });

        return response()->json([
            'message' => 'Order cancelled successfully.',
            'data' => $order->load(['orderItem.variants', 'latestpayments']),
        ]);
    }
}
