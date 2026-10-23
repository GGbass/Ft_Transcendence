<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GameMatch extends Model
{
    protected $table = 'matches';

    protected $fillable = [
        'match_id',
        'mode',
        'map',
        'num_players',
        'started_at',
        'ended_at',
        'duration_ms',
        'raw_result',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'ended_at' => 'datetime',
        'raw_result' => 'array',
    ];

    public function players()
    {
        return $this->hasMany(MatchPlayer::class, 'match_id');
    }
}