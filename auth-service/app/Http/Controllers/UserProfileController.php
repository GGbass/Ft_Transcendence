<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Inertia\Inertia;
class UserProfileController extends Controller
{
    public function show(User $user)
    {
          return Inertia::render('users/profile', [
            'profileUser' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'bio' => $user->bio,
                'avatar' => $user->avatar,
                'last_seen_at' => $user->last_seen_at,
               // 'updated_at' => $user->updated_at,
               'id_online' => $user->last_seen_at && $user->last_seen_at->gt(now()->subMinutes(2))
            ],
        ]);
    }

    

}
