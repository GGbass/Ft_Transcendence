<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;
use App\Models\UserGameStat;

class ProfileController extends Controller
{

    public function show(Request $request)
    {
        $user = $request->user();

        $stats = UserGameStat::firstOrCreate(
            ['user_id' => $user->id],
            [
                'games_played' => 0,
                'wins' => 0,
                'losses' => 0,
                'kills' => 0,
                'deaths' => 0,
                'experience' => 0,
                'level' => 1,
                'rating' => 1000,
            ]
        );

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username ?? $user->name,
            'bio' => $user->bio,
            'avatar' => $user->avatar,

            'is_online' =>
                $user->last_seen_at !== null &&
                $user->last_seen_at->gt(now()->subMinutes(2)),

            'last_seen_at' => $user->last_seen_at,

            'games_played' => $stats->games_played,
            'wins' => $stats->wins,
            'losses' => $stats->losses,
            'kills' => $stats->kills,
            'deaths' => $stats->deaths,
            'experience' => $stats->experience,
            'level' => $stats->level,
            'rating' => $stats->rating,

            'two_factor_enabled' =>
                $user->two_factor_secret !== null &&
                $user->two_factor_confirmed_at !== null,
        ]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'username' => [
                'required',
                'string',
                'max:30',
                Rule::unique('users', 'username')
                    ->ignore($user->id),
            ],

            'bio' => [
                'nullable',
                'string',
                'max:500',
            ],
        ]);

        $user->update($validated);

        return response()->json([
            'message' => 'Profile updated successfully',
            'profile' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'bio' => $user->bio,
                'avatar' => $user->avatar,
            ],
        ]);
    }

    public function presetAvatar(Request $request)
    {
        $validated = $request->validate([
            'avatar' => [
                'required',
                'string',
                'in:crystal_mouler.png,fire_knight.png,monk.png,water_princess.png',
            ],
        ]);

        $user = $request->user();

        $user->avatar = $validated['avatar'];
        $user->save();

        return response()->json([
            'avatar' => $user->avatar,
        ]);
    }

    public function avatar(Request $request)
    {
        $request->validate([
            'avatar' => [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:3072',
            ],
        ]);

        $user = $request->user();

        // Delete previous uploaded avatar
        if (
            $user->avatar &&
            str_starts_with($user->avatar, 'avatars/')
        ) {
            Storage::disk('public')
                ->delete($user->avatar);
        }

        $path = $request
            ->file('avatar')
            ->store('avatars', 'public');

        $user->avatar = $path;
        $user->save();

        return response()->json([
            'avatar' => $path,
            'avatarUrl' => asset(
                'storage/' . $path
            ),
        ]);
    }
}