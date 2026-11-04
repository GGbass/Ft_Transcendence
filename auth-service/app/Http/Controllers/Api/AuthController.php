<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'Invalid credentials',
            ], 422);
        }

        // 2FA enabled: do NOT login yet
        if ($user->hasEnabledTwoFactorAuthentication()) {

            $request->session()->put('2fa_user_id', $user->id);
            $request->session()->put(
                '2fa_remember',
                $request->boolean('remember')
            );

            return response()->json([
                'two_factor_required' => true,
            ]);
        }

        // Normal login
        Auth::login(
            $user,
            $request->boolean('remember')
        );

        $request->session()->regenerate();

        return response()->json([
            'two_factor_required' => false,
            'user' => $user,
        ]);
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logout successful',
        ]);
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'username' => [
                'required',
                'string',
                'min:3',
                'max:12',
                'regex:/^[A-Za-z0-9_-]+$/',
                'unique:users,username',
            ],

            'email' => [
                'required',
                'email',
                'max:48',
                'unique:users,email',
            ],

            'password' => [
                'required',
                'string',
                'min:8',
                'max:48',
                'regex:/^[A-Za-z0-9@,.\-?¿=]+$/u',
                'confirmed',
            ],
        ]);

        $user = User::create([
            'username' => $validated['username'],
            'name' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        return response()->json([
            'message' => 'User registered successfully',
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'name' => $user->name,
                'email' => $user->email,
            ],
        ], 201);
    }
}
