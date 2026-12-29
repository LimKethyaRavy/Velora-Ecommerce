<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payments;
use App\Models\Orders;
use App\Service\KhqrService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    protected KhqrService $khqrService;

    public function __construct(KhqrService $khqrService)
    {
        $this->khqrService = $khqrService;
    }

    public function generatePayment(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_id' => ['required', 'integer', 'exists:orders,id'],
            // 'amount'             => 'required|numeric|min:0.01',
            // 'currency'           => 'nullable|string|in:USD,KHR',
            // 'expiration_minutes' => 'nullable|integer|min:1|max:60',
        ]);

        $order = Orders::where('user_id', $request->user()->id)
            ->findOrFail($validated['order_id']);

        if (
            $order->payment_status === 'paid' ||
            $order->status === 'cancelled'
        ) {
            return response()->json([
                'status' => 'error',
                'message' => 'This order cannot be paid.',
            ], 409);
        }

        $referenceNo = 'ORD-' . $order->id;

        $amount = (float) $order->total_amount;

        $currency = 'usd';

        $expirationMinutes = 3;

        $formattedAmount = number_format($amount, 2, '.', '');

        // ===================Prevent Generate anther qr while anther one still active================
        $existingPayment = Payments::where('order_id', $order->id)
            ->where('payment_method', 'bakong_khqr')
            ->where('payment_status', 'pending')
            ->where('expires_at', '>', now())
            ->latest()
            ->first();

        if ($existingPayment) {
            return response()->json([
                'status' => 'success',
                'message' => 'Existing payment QR found.',
                'payment_id' => $existingPayment->id,
                'qr_string' => $existingPayment->qr_string,
                'md5' => $existingPayment->md5,
                'deeplink' => 'https://bakong.page.link/pay?qr=' . urlencode($existingPayment->qr_string),
                'expires_at' => $existingPayment->expires_at,
            ]);
        }


        $qrResult = $this->khqrService->generateQr(
            billNumber: $referenceNo,
            amount: $formattedAmount,
            currency: $currency,
            expirationMinutes: $expirationMinutes
        );

        if (!$qrResult['success']) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Failed to generate QR: ' . ($qrResult['error'] ?? 'Unknown error'),
            ], 400);
        }


        $payment = Payments::create([
            'order_id'       => $order->id,
            'amount'         => $amount,
            'currency'       => $currency,
            'payment_method' => 'bakong_khqr',
            'payment_status' => 'pending',
            'md5'            => $qrResult['md5'],
            'qr_string'      => $qrResult['qr_code'],
            'expires_at'     => $qrResult['expires_at'],
            'collected_by'   => $request->user()?->id,
        ]);

        return response()->json([
            'status'     => 'success',
            'payment_id' => $payment->id,
            'qr_string'  => $payment->qr_string,
            'md5'        => $payment->md5,
            'deeplink'   => $qrResult['deeplink'] ?? null,
            'expires_at' => $qrResult['expires_at'] ?? now()->addMinutes($expirationMinutes),
        ], 201);
    }

    public function verifyPayment(string $paymentId): JsonResponse
    {
        $payment = Payments::whereHas('order', function ($query) {
            $query->where('user_id', auth()->id());
        })
            ->with('order')
            ->findOrFail($paymentId);

        if ($payment->payment_method !== 'bakong_khqr') {
            return response()->json([
                'status' => 'error',
                'message' => 'This payment is not a Bakong payment.',
            ], 400);
        }

        if ($payment->payment_status === 'paid') {
            return response()->json([
                'status' => 'success',
                'paid' => true,
                'message' => 'Payment already completed.',
            ]);
        }


        if (!$payment->md5) {
            return response()->json([
                'status' => 'error',
                'message' => 'Payment verification information is missing.',
            ], 400);
        }


        $verification = $this->khqrService->verifyTransaction(
            $payment->md5
        );

        if (!$verification['success']) {
            return response()->json([
                'status' => 'error',
                'paid' => false,
                'message' => 'Unable to verify payment. Please try again.',
            ], 503);
        }


        if ($verification['paid']) {

            DB::transaction(function () use ($payment, $verification) {

                $lockedPayment = Payments::whereKey($payment->id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($lockedPayment->payment_status === 'paid') {
                    return;
                }

                $lockedOrder = Orders::whereKey($lockedPayment->order_id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($lockedOrder->status === 'cancelled') {
                    throw new \RuntimeException(
                        'Cannot complete payment for a cancelled order.'
                    );
                }

                $lockedPayment->update([
                    'payment_status' => 'paid',
                    'bakong_txn_hash' =>
                    $verification['data']['hash']
                        ?? $verification['hash']
                        ?? null,
                    'paid_at' => now(),
                ]);

                $lockedOrder->update([
                    'payment_status' => 'paid',
                ]);
            });

            return response()->json([
                'status' => 'success',
                'paid' => true,
                'message' => 'Payment verified successfully.',
            ]);
        }


        if (
            $payment->expires_at &&
            $payment->expires_at->isPast()
        ) {
            return response()->json([
                'status' => 'expired',
                'paid' => false,
                'message' => 'QR code has expired. Please generate a new payment QR.',
            ], 410);
        }

        return response()->json([
            'status' => 'pending',
            'paid' => false,
            'message' => 'Payment not completed yet.',
        ]);
    }
    public function confirmCodPayments(Request $request, int $orderId): JsonResponse
    {
        $adminId = $request->user()->id;

        $order = DB::transaction(function () use ($orderId, $adminId) {

            $order = Orders::lockForUpdate()->findOrFail($orderId);

            if ($order->status !== 'delivered') {
                abort(409, 'Order must be delivered before confirming cash.');
            }

            $payment = Payments::where('order_id', $order->id)
                ->where('payment_method', 'cash_on_delivery')
                ->lockForUpdate()
                ->latest()
                ->first();

            if (!$payment) {
                abort(404, 'COD payment not found.');
            }

            if ($payment->payment_status !== 'pending') {
                abort(409, 'This payment cannot be confirmed.');
            }

            $payment->update([
                'payment_status' => 'paid',
                'collected_by' => $adminId,
                'paid_at' => now(),
            ]);

            $order->update([
                'payment_status' => 'paid',
            ]);

            return $order;
        });

        return response()->json([
            'status' => 'success',
            'message' => 'Cash received successfully.',
            'data' => $order->load([
                'user',
                'orderItem.variants',
                'latestpayments',
            ]),
        ]);
    }
}
