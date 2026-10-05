<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class UserProfileController extends Controller
{
    public function show(User $user)
    {
        return inertia('users/show', [
            'profileUser' =>
            [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'bio' => $user->bio,
                'avatar' => $user->avatar,
                'last_seen_at' => $user->last_seen_at,
                'updated_at' => $user->updated_at,
            ],
        ]);
    }

}
