<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('match_players', function (Blueprint $table) {
            $table->id();

            $table->foreignId('match_id')
                ->constrained('matches')
                ->cascadeOnDelete();

            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->string('hero', 100)->nullable();

            $table->unsignedInteger('kills')->default(0);
            $table->unsignedInteger('deaths')->default(0);

            $table->string('team', 50)->nullable();

            $table->boolean('won')->default(false);

            $table->timestamps();

            $table->unique([
                'match_id',
                'user_id',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('match_players');
    }
};