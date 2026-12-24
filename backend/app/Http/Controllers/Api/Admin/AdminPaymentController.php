<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payments;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminPaymentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $payments = Payments::query()
            ->with([
            'order.user',
            'collector',
            ])
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->trim();

                $query->where(function ($paymentQuery) use ($search) {
                    $paymentQuery
                        ->where('id', $search)
                        ->orWhere('md5', 'like', '%' . $search . '%')
                        ->orWhereHas('order', function ($orderQuery) use ($search) {
                            $orderQuery
                                ->where('id', $search)
                                ->orWhereHas('user', function ($userQuery) use ($search) {
                                    $userQuery
                                        ->where('name', 'like', '%' . $search . '%')
                                        ->orWhere('email', 'like', '%' . $search . '%');
                                });
                        });
                });
            })
            ->when(
                $request->filled('payment_status'),
                fn ($query) => $query->where('payment_status', $request->string('payment_status'))
            )
            ->when(
                $request->filled('payment_method'),
                fn ($query) => $query->where('payment_method', $request->string('payment_method'))
            )
            ->latest()
            ->paginate(15);

        $payments->appends($request->only([
            'search',
            'payment_status',
            'payment_method',
        ]));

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
