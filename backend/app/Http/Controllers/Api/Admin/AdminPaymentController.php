<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payments;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminPaymentController extends Controller
{
    public function index(): JsonResponse
    {

        $payments = Payments::with([
            'order.users',
            'collector',
        ])->latest()->paginate(15);

        return response()->json([
            'status' => 'success',
            'data' => $payments,
        ]);
    }

    public function statistics(): JsonResponse
    {
        return response()->json([
            'total_payments' => Payments::count(),

            'successful_payments' => Payments::where(
                'payment_status',
                'paid'
            )->count(),

            'pending_payments' => Payments::where(
                'payment_status',
                'pending'
            )->count(),

            'failed_payments' => Payments::where(
                'payment_status',
                'failed'
            )->count(),

            'refunded_payments' => Payments::where(
                'payment_status',
                'refunded'
            )->count(),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $payment = Payments::with([
            'order.user',
            'collector',
        ])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $payment,
        ]);
    }
}
