<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_game_stats', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->unique()
                ->constrained('users')
                ->cascadeOnDelete();

            $table->unsignedInteger('games_played')->default(0);

            $table->unsignedInteger('wins')->default(0);
            $table->unsignedInteger('losses')->default(0);

            $table->unsignedInteger('kills')->default(0);
            $table->unsignedInteger('deaths')->default(0);

            $table->unsignedInteger('experience')->default(0);
            $table->unsignedInteger('level')->default(1);

            $table->integer('rating')->default(1000);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_game_stats');
    }
};