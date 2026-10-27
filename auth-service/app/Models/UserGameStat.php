<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserGameStat extends Model
{
    protected $fillable = [
        'user_id',
        'games_played',
        'wins',
        'losses',
        'kills',
        'deaths',
        'experience',
        'level',
        'rating',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}