<?php

namespace App\Services;

use Exception;
use Illuminate\Support\Facades\Log;
use KHQR\BakongKHQR;
use KHQR\Helpers\KHQRData;
use KHQR\Models\IndividualInfo;
use KHQR\Models\MerchantInfo;

class KhqrService
{
    protected string $accountId;
    protected string $merchantName;
    protected string $merchantCity;
    protected ?string $apiToken;

    public function __construct()
    {
        $this->accountId    = (string) config('services.bakong.account_id', '');
        $this->merchantName = (string) config('services.bakong.merchant_name', 'Lim KethyaRavy');
        $this->merchantCity = (string) config('services.bakong.merchant_city', 'Phnom Penh');
        $this->apiToken     = config('services.bakong.api_token') ?? config('services.bakong.token');
    }

    /**
     * Generate a dynamic KHQR with an optional expiration time (in minutes).
     */
    public function generateQr(
        string $billNumber,
        float $amount,
        string $currency = 'USD',
        int $expirationMinutes = 10
    ): array {
        try {
            $isKhr = strtoupper($currency) === 'KHR';

            $currencyType = $isKhr
                ? KHQRData::CURRENCY_KHR
                : KHQRData::CURRENCY_USD;

            $formattedAmount = $isKhr ? round($amount) : round($amount, 2);

            $expirationMs = (int) round(microtime(true) * 1000) + ($expirationMinutes * 60 * 1000);
            $expirationTimestamp = (string) $expirationMs;

            $isMerchant = str_contains($this->accountId, '@bkmc') || str_contains($this->accountId, '@abam');

            if ($isMerchant) {
                $merchantInfo = new MerchantInfo(
                    bakongAccountID: $this->accountId,
                    merchantName: $this->merchantName,
                    merchantCity: $this->merchantCity,
                    merchantID: $this->accountId,
                    acquiringBank: 'Bakong',
                    currency: $currencyType,
                    amount: $formattedAmount,
                    billNumber: $billNumber,
                    mobileNumber: '',
                   
                );
            } else {
                $individualInfo = new IndividualInfo(
                    bakongAccountID: $this->accountId,
                    merchantName: $this->merchantName,
                    merchantCity: $this->merchantCity,
                    currency: $currencyType,
                    amount: $formattedAmount,
                    billNumber: $billNumber,
                    storeLabel: null,
                   
                );
            }

            $bakongKhqr = new BakongKHQR($this->apiToken);

            $response = $isMerchant
                ? $bakongKhqr->generateMerchant($merchantInfo)
                : $bakongKhqr->generateIndividual($individualInfo);

            $qrData = $response->data['qr'] ?? null;
            $md5    = $response->data['md5'] ?? null;

            if (!$qrData || !$md5) {
                return [
                    'success' => false,
                    'error'   => $response->status['message'] ?? 'SDK returned invalid or empty QR payload.',
                ];
            }

            return [
                'success'    => true,
                'qr_code'    => $qrData,
                'md5'        => $md5,
                'deeplink'   => 'https://bakong.page.link/pay?qr=' . urlencode($qrData),
                'expires_at' => now()->addMinutes($expirationMinutes)->toIso8601String(),
            ];
        } catch (Exception $e) {
            Log::error('Bakong Generate QR Exception: ' . $e->getMessage());

            return [
                'success' => false,
                'error'   => $e->getMessage(),
            ];
        }
    }

    /**
     * Verify payment status against NBC Bakong API using MD5 hash.
     */
    public function verifyTransaction(string $md5Hash): array
    {
        if (!$this->apiToken) {
            return [
                'success' => false,
                'paid'    => false,
                'status'  => 'PENDING',
                'message' => 'Bakong API Token is missing in configuration.',
            ];
        }

        try {
            $bakongKhqr = new BakongKHQR($this->apiToken);
            $response   = $bakongKhqr->checkTransactionByMD5($md5Hash);

            $resArray = is_object($response)
                ? json_decode(json_encode($response), true)
                : (array) $response;

            Log::info('Bakong Verify Response Raw:', $resArray);

            $responseCode = $resArray['responseCode'] ?? $resArray['errorCode'] ?? null;
            $dataPayload  = $resArray['data'] ?? null;

            $isPaid = ($responseCode === 0 || $responseCode === '0') && !empty($dataPayload);

            return [
                'success' => true,
                'paid'    => $isPaid,
                'status'  => $isPaid ? 'SUCCESS' : 'PENDING',
                'data'    => $dataPayload,
                'raw'     => $resArray,
            ];
        } catch (Exception $e) {
            Log::error('Bakong Verify Exception: ' . $e->getMessage());

            return [
                'success' => false,
                'paid'    => false,
                'status'  => 'PENDING',
                'error'   => $e->getMessage(),
            ];
        }
    }
}
