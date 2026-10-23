<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('matches', function (Blueprint $table) {
            $table->id();

            // Example:
            // match-1792698633761-cave-duel
            $table->string('match_id')->unique();

            $table->string('mode', 30)->nullable();
            $table->string('map', 100)->nullable();

            $table->unsignedInteger('num_players')->default(2);

            $table->timestamp('started_at')->nullable();
            $table->timestamp('ended_at')->nullable();

            $table->unsignedBigInteger('duration_ms')->nullable();

            $table->json('raw_result')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('matches');
    }
};