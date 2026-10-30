<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use App\Models\User;

class OAuthController extends Controller
{
    public function redirect(string $provider)
    {
        if (!in_array($provider, ['google', 'github'])) {
            abort(404);
        }

        return Socialite::driver($provider)->stateless()->redirect();
    }
    public function callback(string $provider)
    {
        if (!in_array($provider, ['google', 'github'])) {
            abort(404);
        }

        $socialUser = Socialite::driver($provider)->stateless()->user();

        $providerIdColumn = $provider . '_id';

        // 1. Try to find an already-linked OAuth account
        $user = User::where($providerIdColumn, $socialUser->getId())->first();

        if(!$user && $socialUser->getEmail())
        {
            // 2. If not found, try to find a user by email
            $user = User::where('email', $socialUser->getEmail())->first();
        }
            // 3. Create a new user only if neither exists
        if (!$user) {
            $user = User::create([
                'name' => $socialUser->getName() ?? $socialUser->getNickname() ?? 'User_' . Str::random(8),
                'email' => $socialUser->getEmail(),
                $providerIdColumn => $socialUser->getId(),
                'password' => bcrypt(Str::random(16)), // Random password for OAuth users
            ]);
        }
        // 4. Existing account: link GitHub/Google ID
        
        else
        {
            if(!$user->$providerIdColumn)
            {
                $user->$providerIdColumn = $socialUser->getId();
                $user->save();
            }
        }

        Auth::login($user);

        request()->session()->regenerate();

        return redirect( env('FRONTEND_URL', 'https://localhost:8443'));
    }       
}
