<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payments;
use App\Services\KhqrService;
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
            'order_id'           => 'required|exists:orders,id',
            'amount'             => 'required|numeric|min:0.01',
            'currency'           => 'nullable|string|in:USD,KHR',
            'expiration_minutes' => 'nullable|integer|min:1|max:60',
        ]);

        $referenceNo       = 'ORD-' . $validated['order_id'];
        $currency          = $validated['currency'] ?? 'USD';
        $expirationMinutes = $validated['expiration_minutes'] ?? 10;
        $formattedAmount   = number_format((float) $validated['amount'], 2, '.', '');

        // Generate QR code via KhqrService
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

        // Save payment record matching your Payments $fillable columns
        $payment = Payments::create([
            'order_id'       => $validated['order_id'],
            'amount'         => $validated['amount'],
            'currency'       => $currency,
            'payment_method' => 'bakong_khqr',
            'payment_status' => 'pending',
            'md5'            => $qrResult['md5'],
            'qr_string'      => $qrResult['qr_code'],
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
        $payment = Payments::with('order')->findOrFail($paymentId);

        // 1. Check if already completed
        if (in_array($payment->payment_status, ['paid', 'completed'])) {
            return response()->json([
                'status'  => 'success',
                'paid'    => true,
                'message' => 'Payment already completed.',
            ]);
        }

        // 2. Check if expired (10 minutes from creation since expires_at isn't in $fillable)
        if ($payment->created_at && $payment->created_at->addMinutes(10)->isPast()) {
            if ($payment->payment_status !== 'expired') {
                $payment->update(['payment_status' => 'expired']);
            }

            return response()->json([
                'status'  => 'expired',
                'paid'    => false,
                'message' => 'QR code has expired. Please generate a new payment QR.',
            ], 410);
        }

        // 3. Ensure Bakong MD5 hash exists
        if (!$payment->md5) {
            return response()->json([
                'status'  => 'error',
                'message' => 'No Bakong MD5 hash associated with this payment.',
            ], 400);
        }

        // 4. Query Bakong Open API
        $verification = $this->khqrService->verifyTransaction($payment->md5);

        // 5. Update payment and order inside a DB transaction if confirmed
        if ($verification['paid']) {
            DB::transaction(function () use ($payment, $verification) {
                $payment->update([
                    'payment_status'  => 'paid',
                    'bakong_txn_hash' => $verification['data']['hash'] ?? $verification['hash'] ?? null,
                    'paid_at'         => now(),
                ]);

                if ($payment->order) {
                    $payment->order->update([
                        'payment_status' => 'paid',
                        'status'         => 'confirmed',
                    ]);
                }
            });

            return response()->json([
                'status'  => 'success',
                'paid'    => true,
                'message' => 'Payment verified successfully.',
            ]);
        }

        return response()->json([
            'status'  => 'pending',
            'paid'    => false,
            'message' => 'Payment not completed yet.',
        ]);
    }
}
