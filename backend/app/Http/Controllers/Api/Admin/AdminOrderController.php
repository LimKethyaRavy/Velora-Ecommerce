<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Orders;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminOrderController extends Controller
{
    // private function ensureAdmin(Request $request): void
    // {
    //     if (strtolower((string) $request->user()?->role) !== 'admin') {
    //         abort(403, 'Administrator access required.');
    //     }
    // }

     public function index(Request $request): JsonResponse
    {
        //  $this->ensureAdmin($request);

        $orders = Orders::query()
            ->with([
                'user',
                'orderItem.variants',
                'latestpayments',
            ])
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->status);
            })
            ->when($request->filled('payment_status'), function ($query) use ($request) {
                $query->where('payment_status', $request->payment_status);
            })
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->search;

                $query->where(function ($q) use ($search) {
                    $q->where('id', 'like', "%{$search}%")
                        ->orWhereHas('user', function ($userQuery) use ($search) {
                            $userQuery->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                        });
                });
            })
            ->latest()
            ->paginate(15);

        return response()->json([
            'message' => 'Orders retrieved successfully.',
            'data' => $orders,
        ]);
    }

    // 2. Get one order
    public function show(Request $request, int $id): JsonResponse
    {
        $this->ensureAdmin($request);

        $order = Orders::with([
            'user',
            'orderItem.variants',
            'latestpayments',
        ])->findOrFail($id);

        return response()->json([
            'message' => 'Order details retrieved successfully.',
            'data' => $order,
        ]);
    }

    // 3. Get order statistics
    public function statistics(Request $request): JsonResponse
    {
        $this->ensureAdmin($request);

        return response()->json([
            'total_orders' => Orders::count(),

            'pending' => Orders::where('status', 'pending')->count(),

            'processing' => Orders::where('status', 'processing')->count(),

            'shipped' => Orders::where('status', 'shipped')->count(),

            'delivered' => Orders::where('status', 'delivered')->count(),

            'cancelled' => Orders::where('status', 'cancelled')->count(),
        ]);
    }

    // 4. Update order status
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $this->ensureAdmin($request);

        $validated = $request->validate([
            'status' => [
                'required',
                'in:pending,processing,shipped,delivered,cancelled',
            ],
        ]);

        $order = DB::transaction(function () use ($id, $validated) {

            $order = Orders::lockForUpdate()->findOrFail($id);

            $currentStatus = $order->status;
            $newStatus = $validated['status'];

            // Allowed status transitions
            $allowedTransitions = [
                'pending' => ['processing', 'cancelled'],
                'processing' => ['shipped', 'cancelled'],
                'shipped' => ['delivered'],
                'delivered' => [],
                'cancelled' => [],
            ];

            if ($currentStatus === $newStatus) {
                return $order;
            }

            if (!in_array(
                $newStatus,
                $allowedTransitions[$currentStatus] ?? [],
                true
            )) {
                throw ValidationException::withMessages([
                    'status' => [
                        "Cannot change order status from {$currentStatus} to {$newStatus}."
                    ],
                ]);
            }

            // Do not allow shipping an unpaid Bakong order
            $payment = $order->latestpayments()->first();

            if (
                $newStatus === 'shipped'
                && $payment?->payment_method === 'bakong_khqr'
                && $order->payment_status !== 'paid'
            ) {
                throw ValidationException::withMessages([
                    'payment_status' => [
                        'This Bakong order must be paid before shipping.'
                    ],
                ]);
            }

            $order->update([
                'status' => $newStatus,
            ]);

            return $order;
        });

        return response()->json([
            'message' => 'Order status updated successfully.',
            'data' => $order->load([
                'user',
                'orderItem.variants',
                'latestpayments',
            ]),
        ]);
    }
}
