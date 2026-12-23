<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Orders;
use App\Models\Payments;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    public function statistics() : JsonResponse {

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

    public function revenue(): JsonResponse{

    $revenue = Payments::query()->where('payment_status', 'paid')->whereNotNull('paid_at')->where('paid_at', '>=', now()->subDay(6)->startOfDay())->selectRaw('DATE(paid_at) as date, currency, SUM(amount) as total')->groupBy('date', 'currency')
        ->orderBy('date')
        ->get();

            return response()->json([
        'status' => 'success',
        'data' => $revenue,
    ]);

    }

    public function orderStatus(): JsonResponse{
        $orderStatus = Orders::query()->selectRaw('status, COUNT(*) as total')->groupBy('status')->get();

         return response()->json([
        'status' => 'success',
        'data' => $orderStatus,
    ]);
    }


}
