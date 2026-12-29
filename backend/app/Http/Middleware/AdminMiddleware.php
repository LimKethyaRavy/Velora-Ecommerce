<?php

namespace App\Http\Middleware;

use Carbon\Carbon;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{

  private const ADMIN_ROLES = [
            'super_admin',
            'admin',
            'staff'
        ];

        private const INACTIVITY_LIMIT = 60;

    public function handle(Request $request, Closure $next): Response
    {

    $user = $request->user();

      
        if (! $request->user()) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        if(!in_array(strtolower((string) $user->role), self::ADMIN_ROLES, true)) {

        return response()->json([
            'message' => 'Administrator access requried'
        ], 403);


        }

        $token =$user->currentAccessToken();

        if(!$token || ! method_exists($token, 'getAttribute')){

        return response()->json([
            'message' => 'Invalid authentication token'
        ]);
        }

        $lastActivity = $token->last_activity_at;

        if(!$lastActivity) {

        $token ->forceFill([
            'last_activity_at' => now()
        ])->save();
        } else {
            $expiredat = Carbon::parse($lastActivity)->addMinutes(self::INACTIVITY_LIMIT);

            if(now()->greaterThanOrEqualTo($expiredat)) {
                $token->delete();

                return response()->json([
                    'message' => 'Your admin session has expired. Please login again'
                ], 401);
            }
        }



        // if (strtolower((string) $request->user()->role) !== 'admin') {
        //     return response()->json([
        //         'message' => 'Administrator access required.',
        //     ], 403);
        // }

        return $next($request);
    }
}
