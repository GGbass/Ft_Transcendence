<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserGameStat;

class LeaderboardController extends Controller
{
    public function index()
    {
        $players = UserGameStat::with('user')
            ->orderByDesc('rating')
            ->orderByDesc('wins')
            ->get()
            ->values()
            ->map(function ($stats, $index) {

                return [
                    'rank' =>
                        $index + 1,

                    'id' =>
                        $stats->user_id,

                    'name' =>
                        $stats->user->username
                        ?? $stats->user->name,

                    'avatar' =>
                        $stats->user->avatar,

                    'matches' =>
                        $stats->games_played,

                    'wins' =>
                        $stats->wins,

                    'losses' =>
                        $stats->losses,

                    'kills' =>
                        $stats->kills,

                    'deaths' =>
                        $stats->deaths,

                    'experience' =>
                        $stats->experience,

                    'level' =>
                        $stats->level,

                    'rating' =>
                        $stats->rating,
                ];
            });

        return response()->json([
            'players' => $players,
        ]);
    }
}