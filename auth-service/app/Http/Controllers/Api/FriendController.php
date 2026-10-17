<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Friendship;
use App\Models\User;
use Illuminate\Http\Request;

class FriendController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $friendships = Friendship::where('status', 'accepted')
            ->where(function ($query) use ($user) {
                $query
                    ->where('sender_id', $user->id)
                    ->orWhere('receiver_id', $user->id);
            })
            ->get();

        $friendIds = $friendships->map(function ($friendship) use ($user) {

            if ((int) $friendship->sender_id === (int) $user->id) {
                return $friendship->receiver_id;
            }

            return $friendship->sender_id;
        });

        $friends = User::whereIn('id', $friendIds)
            ->get()
            ->map(function ($friend) {

                $isOnline =
                    $friend->last_seen_at !== null &&
                    $friend->last_seen_at->gt(
                        now()->subMinutes(2)
                    );

                return [
                    'id' => $friend->id,

                    'name' =>
                        $friend->username
                        ?? $friend->name,

                    'username' =>
                        $friend->username,

                    'avatar' =>
                        $friend->avatar,

                    'status' =>
                        $isOnline
                            ? 'online'
                            : 'offline',

                    'last_seen_at' =>
                        $friend->last_seen_at,
                ];
            });

        return response()->json([
            'friends' => $friends,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'username' => [
                'required',
                'string',
            ],
        ]);

        $currentUser = $request->user();

        $friend = User::where(
            'username',
            $validated['username']
        )->first();

        if (!$friend) {
            return response()->json([
                'message' => 'User not found.',
            ], 404);
        }

        if ($friend->id === $currentUser->id) {
            return response()->json([
                'message' =>
                    'You cannot add yourself as a friend.',
            ], 422);
        }

        $alreadyFriend = Friendship::where(function ($query) use (
            $currentUser,
            $friend
        ) {
            $query
                ->where('sender_id', $currentUser->id)
                ->where('receiver_id', $friend->id);
        })
        ->orWhere(function ($query) use (
            $currentUser,
            $friend
        ) {
            $query
                ->where('sender_id', $friend->id)
                ->where('receiver_id', $currentUser->id);
        })
        ->exists();

        if ($alreadyFriend) {
            return response()->json([
                'message' =>
                    'This user is already your friend.',
            ], 422);
        }

        Friendship::create([
            'sender_id' => $currentUser->id,
            'receiver_id' => $friend->id,
            'status' => 'accepted',
        ]);

        return response()->json([
            'message' =>
                'Friend added successfully.',

            'friend' => [
                'id' => $friend->id,

                'name' =>
                    $friend->username
                    ?? $friend->name,

                'username' =>
                    $friend->username,

                'avatar' =>
                    $friend->avatar,

                'status' =>
                    $friend->last_seen_at &&
                    $friend->last_seen_at->gt(
                        now()->subMinutes(2)
                    )
                        ? 'online'
                        : 'offline',
            ],
        ], 201);
    }

    public function destroy(
        Request $request,
        User $friend
    ) {
        $user = $request->user();

        Friendship::where([
            'sender_id' => $user->id,
            'receiver_id' => $friend->id,
        ])->delete();

        Friendship::where([
            'sender_id' => $friend->id,
            'receiver_id' => $user->id,
        ])->delete();

        return response()->json([
            'message' => 'Friend removed.',
        ]);
    }
}