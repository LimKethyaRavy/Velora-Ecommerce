<?php

namespace App\Service;

use Exception;
use Illuminate\Support\Facades\Log;
use KHQR\BakongKHQR;
use KHQR\Helpers\KHQRData;
use KHQR\Models\IndividualInfo;
use KHQR\Models\MerchantInfo;
use KHQR\Models\SourceInfo;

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
    // public function generateQr(
    //     string $billNumber,
    //     float $amount,
    //     string $currency = 'USD',
    //     int $expirationMinutes = 10
    // ): array {
    //     try {
    //         $isKhr = strtoupper($currency) === 'KHR';

    //         $currencyType = $isKhr
    //             ? KHQRData::CURRENCY_KHR
    //             : KHQRData::CURRENCY_USD;

    //         $formattedAmount = $isKhr ? round($amount) : round($amount, 2);

    //         $expirationMs = (int) round(microtime(true) * 1000) + ($expirationMinutes * 60 * 1000);
    //         $expirationTimestamp = (string) $expirationMs;

    //         $isMerchant = str_contains($this->accountId, '@bkmc') || str_contains($this->accountId, '@abam');

    //         if ($isMerchant) {
    //             $merchantInfo = new MerchantInfo(
    //                 bakongAccountID: $this->accountId,
    //                 merchantName: $this->merchantName,
    //                 merchantCity: $this->merchantCity,
    //                 merchantID: $this->accountId,
    //                 acquiringBank: 'Bakong',
    //                 currency: $currencyType,
    //                 amount: $formattedAmount,
    //                 billNumber: $billNumber,
    //                 mobileNumber: '',

    //             );
    //         } else {
    //             $individualInfo = new IndividualInfo(
    //                 bakongAccountID: $this->accountId,
    //                 merchantName: $this->merchantName,
    //                 merchantCity: $this->merchantCity,
    //                 currency: $currencyType,
    //                 amount: $formattedAmount,
    //                 billNumber: $billNumber,
    //                 storeLabel: null,

    //             );
    //         }

    //         $bakongKhqr = new BakongKHQR($this->apiToken);

    //         $response = $isMerchant
    //             ? $bakongKhqr->generateMerchant($merchantInfo)
    //             : $bakongKhqr->generateIndividual($individualInfo);

    //         $qrData = $response->data['qr'] ?? null;
    //         $md5    = $response->data['md5'] ?? null;

    //         if (!$qrData || !$md5) {
    //             return [
    //                 'success' => false,
    //                 'error'   => $response->status['message'] ?? 'SDK returned invalid or empty QR payload.',
    //             ];
    //         }

    //         return [
    //             'success'    => true,
    //             'qr_code'    => $qrData,
    //             'md5'        => $md5,
    //             'deeplink'   => 'https://bakong.page.link/pay?qr=' . urlencode($qrData),
    //             'expires_at' => now()->addMinutes($expirationMinutes)->toIso8601String(),
    //         ];
    //     } catch (Exception $e) {
    //         Log::error('Bakong Generate QR Exception: ' . $e->getMessage());

    //         return [
    //             'success' => false,
    //             'error'   => $e->getMessage(),
    //         ];
    //     }
    // }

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

            // KHR must be an integer, USD must be float with max 2 decimals
            $formattedAmount = $isKhr ? (int) round($amount) : round($amount, 2);

            // Sanitize lengths to strict KHQR limits
            $safeMerchantName = substr(trim($this->merchantName), 0, 25);
            $safeMerchantCity = substr(trim($this->merchantCity), 0, 15);
            $safeBillNumber   = substr(preg_replace('/[^a-zA-Z0-9\-_]/', '', $billNumber), 0, 25);

            // Expiration timestamp in milliseconds (required for dynamic KHQR)
            $expirationTimestamp = (string) ((int) round(microtime(true) * 1000) + ($expirationMinutes * 60 * 1000));

            // Use config flag instead of guessing from account suffix
            $isMerchant = (bool) config('services.bakong.is_merchant', false);

            if ($isMerchant) {
                $merchantInfo = new MerchantInfo(
                    bakongAccountID: $this->accountId,
                    merchantName: $safeMerchantName,
                    merchantCity: $safeMerchantCity,
                    merchantID: (string) config('services.bakong.merchant_id'), // Numeric ID from your bank, NOT accountId
                    acquiringBank: (string) config('services.bakong.acquiring_bank', 'Bakong'),
                    currency: $currencyType,
                    amount: $formattedAmount,
                    billNumber: $safeBillNumber,
                    // expirationTimestamp: $expirationTimestamp
                );
                $response = BakongKHQR::generateMerchant($merchantInfo);
            } else {
                $individualInfo = new IndividualInfo(
                    bakongAccountID: $this->accountId,
                    merchantName: $safeMerchantName,
                    merchantCity: $safeMerchantCity,
                    currency: $currencyType,
                    amount: $formattedAmount,
                    billNumber: $safeBillNumber,
                    // expirationTimestamp: $expirationTimestamp
                );
                $response = BakongKHQR::generateIndividual($individualInfo);
            }

            $qrData = $response->data['qr'] ?? null;
            $md5    = $response->data['md5'] ?? null;

            if (!$qrData || !$md5) {
                return [
                    'success' => false,
                    'error'   => $response->status['message'] ?? 'SDK returned invalid or empty QR payload.',
                ];
            }

            // Verify CRC and EMVCo structure before returning
            if (!BakongKHQR::verify($qrData)->isValid) {
                return [
                    'success' => false,
                    'error'   => 'Generated KHQR failed CRC validation.',
                ];
            }

            return [
                'success'    => true,
                'qr_code'    => $qrData,
                'md5'        => $md5,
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

    // public function generateQr(
    //     string $billNumber,
    //     float $amount,
    //     string $currency = 'USD',
    //     int $expirationMinutes = 10
    // ): array {
    //     try {

    //         // 1. Validate configuration
    //         if (empty($this->accountId) || empty($this->apiToken)) {
    //             throw new Exception('Bakong configuration is incomplete.');
    //         }

    //         // 2. Validate input
    //         if ($amount <= 0) {
    //             throw new Exception('Invalid payment amount.');
    //         }

    //         $currency = strtoupper($currency);

    //         if (!in_array($currency, ['USD', 'KHR'], true)) {
    //             throw new Exception('Unsupported currency.');
    //         }

    //         if ($expirationMinutes < 1 || $expirationMinutes > 60) {
    //             throw new Exception('Invalid expiration time.');
    //         }

    //         // 3. Currency configuration
    //         $isKhr = $currency === 'KHR';

    //         $currencyType = $isKhr
    //             ? KHQRData::CURRENCY_KHR
    //             : KHQRData::CURRENCY_USD;

    //         $formattedAmount = $isKhr
    //             ? round($amount)
    //             : round($amount, 2);

    //         // 4. Detect account type
    //         $isMerchant = str_contains($this->accountId, '@bkrt')
    //             || str_contains($this->accountId, '@abam');

    //         // 5. Build KHQR information
    //         if ($isMerchant) {
    //             $merchantInfo = new MerchantInfo(
    //                 bakongAccountID: $this->accountId,
    //                 merchantName: $this->merchantName,
    //                 merchantCity: $this->merchantCity,
    //                 merchantID: $this->accountId,
    //                 acquiringBank: 'Bakong',
    //                 currency: $currencyType,
    //                 amount: $formattedAmount,
    //                 billNumber: $billNumber,
    //                 mobileNumber: '',
    //             );
    //         } else {
    //             $individualInfo = new IndividualInfo(
    //                 bakongAccountID: $this->accountId,
    //                 merchantName: $this->merchantName,
    //                 merchantCity: $this->merchantCity,
    //                 currency: $currencyType,
    //                 amount: $formattedAmount,
    //                 billNumber: $billNumber,
    //                 storeLabel: null,
    //             );
    //         }

    //         // 6. Generate KHQR
    //         $bakongKhqr = new BakongKHQR($this->apiToken);

    //         $response = $isMerchant
    //             ? $bakongKhqr->generateMerchant($merchantInfo)
    //             : $bakongKhqr->generateIndividual($individualInfo);

    //         $qrData = $response->data['qr'] ?? null;
    //         $md5 = $response->data['md5'] ?? null;

    //         if (!$qrData || !$md5) {
    //             return [
    //                 'success' => false,
    //                 'error' => 'SDK returned invalid QR data.',
    //             ];
    //         }

    //         $crcValidation = BakongKHQR::verify($qrData);

    //         if (!$crcValidation->isValid) {
    //             return [
    //                 'success' => false,
    //                 'error' => 'Generated KHQR failed CRC validation.',
    //             ];
    //         }

    //         // 7. Return generated payment data
    //         return [
    //             'success' => true,
    //             'qr_code' => $qrData,
    //             'md5' => $md5,
    //             'deeplink' => 'https://bakong.page.link/pay?qr=' . urlencode($qrData),
    //             'expires_at' => now()->addMinutes($expirationMinutes)->toIso8601String(),
    //         ];
    //     } catch (Exception $e) {

    //         Log::error('Bakong Generate QR Exception', [
    //             'message' => $e->getMessage(),
    //         ]);

    //         return [
    //             'success' => false,
    //             'error' => 'Unable to generate KHQR.',
    //         ];
    //     }
    // }

    /**
     * Verify payment status against NBC Bakong API using MD5 hash.
     */
    public function verifyTransaction(string $md5Hash): array
    {
        if (!$this->apiToken) {
            return [
                'success' => false,
                'paid' => false,
                'status' => 'ERROR',
                'message' => 'Bakong API Token is missing.',
            ];
        }

        if (empty($md5Hash)) {
            return [
                'success' => false,
                'paid' => false,
                'status' => 'ERROR',
                'message' => 'Invalid payment MD5 hash.',
            ];
        }

        try {
            $bakongKhqr = new BakongKHQR($this->apiToken);

            $response = $bakongKhqr->checkTransactionByMD5($md5Hash);

            $resArray = is_object($response)
                ? json_decode(json_encode($response), true)
                : (array) $response;

            if (!is_array($resArray)) {
                throw new \RuntimeException('Invalid Bakong response format.');
            }

            $responseCode = $resArray['responseCode']
                ?? $resArray['errorCode']
                ?? null;

            $dataPayload = $resArray['data'] ?? null;


            $isPaid = (
                ($responseCode === 0 || $responseCode === '0')
                && !empty($dataPayload)
            );

            Log::info('Bakong transaction verification completed.', [
                'response_code' => $responseCode,
                'paid' => $isPaid,
            ]);

            return [
                'success' => $responseCode !== null,
                'paid' => $isPaid,
                'status' => $isPaid ? 'SUCCESS' : 'PENDING',
                'data' => $dataPayload,
            ];
        } catch (\Throwable $e) {

            Log::error('Bakong Verify Exception: ' . $e->getMessage());

            return [
                'success' => false,
                'paid' => false,
                'status' => 'ERROR',
                'message' => 'Unable to verify transaction.',
            ];
        }
    }

    public function generateDeepLink(string $qrString): array
    {

        try {

            $scoureInfo = new SourceInfo(
                appIconUrl: url('/VeloraLogo.png'),
                appName: "Velora-Fashion",
                appDeepLinkCallback: url('/payment/callback')
            );

            $response = BakongKHQR::generateDeepLink(
                $qrString,
                $scoureInfo
            );

            $resArray = is_object($response) ? json_decode(json_encode($response), true) : (array) $response;

            $responseCode = $resArray['status']['code'] ?? null;

            $shortLink = $resArray['data']['shortLink'] ?? null;

            if ($responseCode !== 0 || empty($shortLink)) {
                return [
                    'success' => false,
                    'error' => 'Unable to generate Bakong Qr',
                ];
            }


            return [
                'success' => true,
                'deeplink' => $shortLink,
            ];
        } catch (\Throwable $e) {

            Log::error('Bakong Deeplink Error: ' . $e->getMessage());

            return [
                'success' => false,
                'error' => 'Unable to generate payment deeplink.',
            ];
        }
    }
}
