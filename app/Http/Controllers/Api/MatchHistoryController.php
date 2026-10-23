<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GameMatch;
use App\Models\MatchPlayer;
use App\Models\User;
use App\Models\UserGameStat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MatchHistoryController extends Controller
{
    public function store(Request $request)
    {
        Log::info(
            'MATCH HISTORY POST RECEIVED',
            $request->all()
        );
        $validated = $request->validate([
            'matchId' => [
                'required',
                'string',
                'max:255',
            ],

            'startedAtIso' => [
                'required',
                'date',
            ],

            'endedAtIso' => [
                'required',
                'date',
            ],

            'durationMs' => [
                'required',
                'integer',
                'min:0',
            ],

            'mode' => [
                'nullable',
                'string',
                'max:50',
            ],

            'map' => [
                'nullable',
                'string',
                'max:100',
            ],

            'numPlayers' => [
                'required',
                'integer',
                'min:1',
            ],

            'result' => [
                'required',
                'in:win,loss,draw',
            ],

            'players' => [
                'required',
                'array',
                'min:1',
            ],

            'players.*.username' => [
                'required',
                'string',
                'max:255',
            ],

            'players.*.hero' => [
                'nullable',
                'string',
                'max:100',
            ],

            'players.*.kills' => [
                'required',
                'integer',
                'min:0',
            ],

            'players.*.deaths' => [
                'required',
                'integer',
                'min:0',
            ],

            'players.*.team' => [
                'nullable',
            ],

            'players.*.won' => [
                'required',
                'boolean',
            ],

            'players.*.isSelf' => [
                'required',
                'boolean',
            ],
        ]);

        $existingMatch = GameMatch::where(
            'match_id',
            $validated['matchId']
        )->first();

        if ($existingMatch) {
            return response()->json([
                'message' => 'Match already registered',
                'match_id' => $existingMatch->id,
            ]);
        }

        $match = DB::transaction(function () use (
            $request,
            $validated
        ) {

            $match = GameMatch::create([
                'match_id' =>
                    $validated['matchId'],

                'mode' =>
                    $validated['mode'] ?? null,

                'map' =>
                    $validated['map'] ?? null,

                'num_players' =>
                    $validated['numPlayers'],

                'started_at' =>
                    $validated['startedAtIso'],

                'ended_at' =>
                    $validated['endedAtIso'],

                'duration_ms' =>
                    $validated['durationMs'],

                'raw_result' =>
                    $request->all(),
            ]);

            foreach ($validated['players'] as $player) {

                $user = User::where(
                    'username',
                    $player['username']
                )->first();

                if (!$user) {
                    continue;
                }

                MatchPlayer::create([
                    'match_id' =>
                        $match->id,

                    'user_id' =>
                        $user->id,

                    'hero' =>
                        $player['hero'] ?? null,

                    'kills' =>
                        $player['kills'],

                    'deaths' =>
                        $player['deaths'],

                    'team' =>
                        $player['team'] ?? null,

                    'won' =>
                        $player['won'],
                ]);

                $stats = UserGameStat::firstOrCreate(
                    [
                        'user_id' => $user->id,
                    ],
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

                $stats->games_played += 1;
                $stats->kills += $player['kills'];
                $stats->deaths += $player['deaths'];

                if ($player['won']) {
                    $stats->wins += 1;
                    $stats->experience += 100;
                    $stats->rating += 25;
                } else {
                    $stats->losses += 1;
                    $stats->experience += 40;
                    $stats->rating = max(
                        0,
                        $stats->rating - 15
                    );
                }

                $stats->level =
                    1 + intdiv(
                        $stats->experience,
                        500
                    );

                $stats->save();
            }

            return $match;
        });

        return response()->json([
            'message' =>
                'Match saved successfully',

            'match_id' =>
                $match->id,
        ], 201);
    }


    public function index(Request $request)
    {
        $user = $request->user();

        $entries = MatchPlayer::with([
            'match',
            'match.players.user',
        ])
            ->where(
                'user_id',
                $user->id
            )
            ->latest('id')
            ->get();

        $matches = $entries->map(
            function ($entry) use ($user) {
                $seconds = intdiv(
                    $match->duration_ms ?? 0,
                    1000);
                $minutes = intdiv($seconds, 60);
                $remainingSeconds =
                $seconds % 60;
                $match = $entry->match;

                $opponent = $match
                    ->players
                    ->first(
                        fn ($player) =>
                            $player->user_id
                            !== $user->id
                    );

                return [
                    'id' =>
                        $match->match_id,

                    'matchId' =>
                        $match->match_id,

                    'startedAtIso' =>
                        optional(
                            $match->started_at
                        )?->toIso8601String(),

                    'endedAtIso' =>
                        optional(
                            $match->ended_at
                        )?->toIso8601String(),

                    'date' =>
                        optional(
                            $match->ended_at
                        )?->format(
                            'Y-m-d H:i'
                        ),

                    'durationMs' => $match->duration_ms,

                    'duration' => sprintf(
                        '%02d:%02d',
                        intdiv((int) $match->duration_ms, 60000),
                        intdiv((int) $match->duration_ms, 1000) % 60
                    ),

                    'mode' =>
                        $match->mode,

                    'map' =>
                        $match->map,

                    'numPlayers' =>
                        $match->num_players,

                    'result' =>
                        $entry->won
                            ? 'win'
                            : 'loss',

                    'self' => [
                        'userId' =>
                            (string) $user->id,

                        'username' =>
                            $user->username,

                        'hero' =>
                            $entry->hero,

                        'kills' =>
                            $entry->kills,

                        'deaths' =>
                            $entry->deaths,

                        'team' =>
                            $entry->team,

                        'won' =>
                            $entry->won,

                        'isSelf' =>
                            true,
                    ],

                    'opponent' =>
                        $opponent?->user
                            ?->username,

                    'opponentHero' =>
                        $opponent?->hero,

                    'players' =>
                        $match
                            ->players
                            ->map(
                                function ($player) use ($user) {
                                    return [
                                        'userId' =>
                                            (string) $player->user_id,

                                        'username' =>
                                            $player->user
                                                ?->username,

                                        'hero' =>
                                            $player->hero,

                                        'kills' =>
                                            $player->kills,

                                        'deaths' =>
                                            $player->deaths,

                                        'team' =>
                                            $player->team,

                                        'won' =>
                                            $player->won,

                                        'isSelf' =>
                                            $player->user_id
                                            === $user->id,
                                    ];
                                }
                            )
                            ->values(),
                ];
            }
        );

        return response()->json([
            'matches' => $matches,
        ]);
    }
}