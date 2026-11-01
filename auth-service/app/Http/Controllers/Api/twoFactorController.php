<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Fortify\Contracts\TwoFactorAuthenticationProvider;
use Laravel\Fortify\Fortify;

class TwoFactorController extends Controller
{
    public function challenge(
        Request $request,
        TwoFactorAuthenticationProvider $provider
    ) {
        $request->validate([
            'code' => ['required', 'string'],
        ]);

        $userId = $request->session()->get('2fa_user_id');

        if (!$userId) {
            return response()->json([
                'message' => 'No 2FA login is pending.',
            ], 422);
        }

        $user = User::find($userId);

        if (!$user || !$user->two_factor_secret) {
            return response()->json([
                'message' => 'Invalid 2FA session.',
            ], 422);
        }

        $secret = Fortify::currentEncrypter()->decrypt(
            $user->two_factor_secret
        );

        $valid = $provider->verify(
            $secret,
            $request->code
        );

        if (!$valid) {
            return response()->json([
                'message' => 'Invalid authentication code.',
            ], 422);
        }

        $remember = $request->session()->get(
            '2fa_remember',
            false
        );

        Auth::login($user, $remember);

        $request->session()->forget([
            '2fa_user_id',
            '2fa_remember',
        ]);

        $request->session()->regenerate();

        return response()->json([
            'message' => '2FA verification successful.',
            'user' => $user,
        ]);
    }
}