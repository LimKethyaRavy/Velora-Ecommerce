<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Laravel\Socialite\Facades\Socialite;
use App\Mail\SentOtpMail;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class AuthController extends Controller
{

    private const ADMIN_ROLE = ['supder_admin', 'admin', 'staff'];

    public function index(): JsonResponse
    {
        $users = User::latest()->get();

        return response()->json([
            'success' => true,
            'message' => 'Users retrieved successfully',
            'data' => $users,
        ], 200);
    }

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'gender' => 'required|in:male,female,other',
            'phone_number' => 'required|string|max:20',
            'password' => [
                'required',
                'confirmed',
                Password::min(8)->mixedCase()->numbers()->symbols()->uncompromised(),
            ],
        ]);

        try {
            $user = User::create([
                'name' => $validated['name'],
                'email' => strtolower($validated['email']),
                'gender' => $validated['gender'],
                'phone_number' => $validated['phone_number'],
                'password' => Hash::make($validated['password']),
                'role' => 'customer',
            ]);

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Account created successfully',
                'token' => $token,
                'token_type' => 'Bearer',
                'data' => $user,
            ], 201);
        } catch (Throwable $e) {
            report($e);

            return response()->json([
                'success' => false,
                'message' => 'Failed to create account',
            ], 500);
        }
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        try {
            $user = User::where('email', strtolower($credentials['email']))->first();

            if (! $user || ! $user->password) {
                return response()->json([
                    'success' => false,
                    'message' => 'Incorrect email or password',
                ], 401);
            }

            $passwordMatches = str_starts_with($user->password, '$')
                ? Hash::check($credentials['password'], $user->password)
                : hash_equals($user->password, $credentials['password']);

            if (! $passwordMatches) {
                return response()->json([
                    'success' => false,
                    'message' => 'Incorrect email or password',
                ], 401);
            }

            if (! str_starts_with($user->password, '$')) {
                $user->password = Hash::make($credentials['password']);
                $user->save();
            }

            if (in_array($user->role, self::ADMIN_ROLE, true)) {

    $this->sendAdminLoginOtp($user);

    return response()->json([
        'success' => true,
        'requires_otp' => true,
        'message' => 'Verification code sent to your email.',
        'email' => $user->email,
    ], 200);

            }


            $user->tokens()->delete();
            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Login successful',
                'token' => $token,
                'token_type' => 'Bearer',
                'user' => $user,
            ], 200);
        } catch (Throwable $e) {
            report($e);

            return response()->json([
                'success' => false,
                'message' => 'Unable to log in right now',
            ], 500);
        }
    }

    public function redirectToGoogle(): RedirectResponse
    {
        /** @var \Laravel\Socialite\Two\AbstractProvider $driver */
        $driver = Socialite::driver('google');

        return $driver->stateless()->redirect();
    }

    public function handleGoogleCallBack(): RedirectResponse
    {
        $frontendUrl = rtrim((string) config('services.frontend_url', 'http://localhost:5173'), '/');

        try {
            /** @var \Laravel\Socialite\Two\AbstractProvider $driver */
            $driver = Socialite::driver('google');

            $googleUser = $driver->stateless()->user();
            $email = $googleUser->getEmail();

            if (! $email) {
                return redirect()->away("{$frontendUrl}/login?error=" . urlencode('Google account did not provide an email address.'));
            }

            $normalizedEmail = strtolower($email);
            $user = User::where('email', $normalizedEmail)->first();

            if (! $user) {
                $user = User::create([
                    'name' => $googleUser->getName() ?: 'Google User',
                    'email' => $normalizedEmail,
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                    'role' => 'customer',
                ]);
            } else {
                $user->update([
                    'name' => $googleUser->getName() ?: $user->name,
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                ]);
            }

            $token = $user->createToken('auth_token')->plainTextToken;

            return redirect()->away("{$frontendUrl}/callback?token=" . urlencode($token));
        } catch (Throwable $e) {
            report($e);

            return redirect()->away("{$frontendUrl}/login?error=" . urlencode('Google sign-in failed. Please try again.'));
        }
    }

    public function redirectToFacebook(): RedirectResponse
    {
        /** @var \Laravel\Socialite\Two\AbstractProvider $driver */

        $driver = Socialite::driver('facebook');

        return $driver->stateless()->redirect();
    }

    public function handelFacebookCallBack(): RedirectResponse
    {

        $frontendUrl = rtrim((string) config('services.frontend_url', 'http://localhost:5173'), '/');
        try {

            /** @var \Laravel\Socialite\Two\AbstractProvider $driver */

            $driver = Socialite::driver('facebook');

            $facebookUser = $driver->stateless()->user();

            $facebookId = $facebookUser->getId();
            $email = $facebookUser->getEmail();
            $normolizedEmail = $email ? strtolower($email) : null;

            $user = User::query()->where('facebook_id', $facebookId)->when($normolizedEmail, fn($query) => $query->orWhere('email', $normolizedEmail))->first();

            if (!$user) {
                $user = User::create([
                    'name' => $facebookUser->getName() ?: 'Facebook User',
                    'email' => $normalizedEmail ?? "{$facebookId}@facebook.local",
                    'facebook_id' => $facebookId,
                    'avatar' => $facebookUser->getAvatar(),
                    'role' => 'customer',
                ]);
            } else {

                $updates = [
                    'name' => $facebookUser->getName() ?: $user->name,
                    'facebook_id' => $facebookId,
                ];

                if ($facebookUser->getAvatar()) {
                    $updates['avatar'] = $facebookUser->getAvatar();
                }

                if ($normolizedEmail && ! $user->email) {
                    $updates['email'] = $normolizedEmail;
                }

                $user->update($updates);
            }

            $token = $user->createToken('facebook_auth')->plainTextToken;

            return redirect()->away("{$frontendUrl}/callback?token=" . urlencode($token));
        } catch (Exception $e) {

            report($e);

            return redirect()->away("{$frontendUrl}/login?error=" . urlencode('Facebook sign-in failed. Please try again.'));
        }
    }

    public function logout(Request $request)
    {
        try {
            $token = $request->user()?->currentAccessToken();

            if (! $token) {
                return response()->json([
                    'message' => 'Logout successfully',
                ], 200);
            }

            $token->delete();

            return response()->json([
                'message' => "Logout successfully"
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'message' => "failed to logout",
                'error' => $e->getMessage()
            ], 500);
        }
    }

    private function sendAdminLoginOtp(User $user): void
    {

        $emailKey = hash('sha256', strtolower($user->email));

        $otp = (string) random_int(100000, 999999);

        Cache::put("velora:otp:login:{$emailKey}", Hash::make($otp), now()->addMinutes(3));

        Cache::forget("velora:otp:login:attempts:{$emailKey}");

        Mail::to($user->email)->send(
            new SentOtpMail($otp, "login")
        );
    }

    public function verifyAdminLoginOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'otp' => 'required|string|size:6'
        ]);

        $email = strtoLower($validated['email']);
        $emailKey = hash('sha256', $email);

        $user = User::where('email', $email)->first();

        if (!$user || !in_array($user->role, self::ADMIN_ROLE, true)) {

            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired otp'
            ], 422);
        }

        $otpKey = "velora:otp:login:{$emailKey}";
        $attemptsKeys = "velora:otp:login:attempts:{$emailKey}";

        $storeOtp = Cache::get($otpKey);

        if (!$storeOtp) {
            return response()->json([
                'success' => false,
                'message' => 'OTP expired. Please login again'
            ]);
        }

        if (!Hash::check($validated['otp'], $storeOtp)) {
            $attempts = Cache::increment($attemptsKeys);

            if ($attempts === 1) {
                Cache::put($attemptsKeys, $attempts, now()->addMinutes(5));
            }

            if ($attempts >= 5) {
                Cache::forget($otpKey);
                Cache::forget($attemptsKeys);

                return response()->json([
                    'suucess' => false,
                    'message' => 'Too many incorrect attempts. Please login agiagn'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired otp'
            ], 422);
        }

        Cache::forget($otpKey);
        Cache::forget($attemptsKeys);

        $user->tokens()->delete();

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Admin login successful.',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $user,
        ], 200);
    }
}
