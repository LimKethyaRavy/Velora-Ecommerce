<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Orders;
use App\Models\Payments;
use App\Models\Product;
use App\Models\User;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    public function statistics(): JsonResponse
    {

        $totalOrders = Orders::count();

        $totalCustomers = User::count();

        $pendingOrders = Orders::where('status', 'pending')->count();

        $revenue = Payments::where('payment_status', 'paid')->selectRaw('currency, SUM(amount) as total')->groupBy('currency')->get();
        $pendingPayments = Payments::where('payment_status', 'pending')
            ->selectRaw('currency, SUM(amount) as total')
            ->groupBy('currency')
            ->get();
        return response()->json([
            'status' => 'success',
            'data' => [
                'total_orders' => $totalOrders,
                'total_customers' => $totalCustomers,
                'pending_orders' => $pendingOrders,
                'revenue' => $revenue,
                'pending_payments' => $pendingPayments,
            ],
        ]);
    }

    public function revenue(): JsonResponse
    {

        $revenue = Payments::query()->where('payment_status', 'paid')->whereNotNull('paid_at')->where('paid_at', '>=', now()->subDay(6)->startOfDay())->selectRaw('DATE(paid_at) as date, currency, SUM(amount) as total')->groupBy('date', 'currency')
            ->orderBy('date')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $revenue,
        ]);
    }

    public function orderStatus(): JsonResponse
    {
        $orderStatus = Orders::query()->selectRaw('status, COUNT(*) as total')->groupBy('status')->get();

        return response()->json([
            'status' => 'success',
            'data' => $orderStatus,
        ]);
    }

    public function paymentMethod(): JsonResponse
    {

        try {

            $paymentsMethod = Payments::query()->selectRaw('payment_method, COUNT(*) as total')->groupBy('payment_method')->get();

            return response()->json([
                'status' => 'success',
                'data' => $paymentsMethod
            ]);
        } catch (Exception $e) {

            return response()->Json([
                'message' => "Error" . $e
            ]);
        }
    }

    public function topProducts(): JsonResponse
{
    $topProducts = \App\Models\Product::query()
        ->join('product_variants', 'products.id', '=', 'product_variants.product_id')
        ->join('order_items', 'product_variants.id', '=', 'order_items.product_variant_id')
        ->join('orders', 'order_items.order_id', '=', 'orders.id')
        ->whereNotIn('orders.status', ['cancelled'])
        ->select(
            'products.id',
            'products.name',
            \Illuminate\Support\Facades\DB::raw(
                'SUM(order_items.quantity) as total_sold'
            )
        )
        ->groupBy('products.id', 'products.name')
        ->orderByDesc('total_sold')
        ->limit(5)
        ->get();

    return response()->json([
        'status' => 'success',
        'data' => $topProducts,
    ]);
}

public function recentOrder(): JsonResponse {

$recentOrder = Orders::with([
    'user',
    'orderItem.variants.product',
    'latestpayments'
])->latest()->limit(5)->get();

return response()->Json([
    'status' => 'success',

    'data' => $recentOrder
]);
}
}
