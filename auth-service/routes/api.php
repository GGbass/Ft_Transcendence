<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\TwoFactorController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\FriendController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post(
    '/2fa/challenge',
    [TwoFactorController::class, 'challenge']
);
Route::middleware(['auth:sanctum', 'last.seen'
])->group(function () {

    Route::get('/user', function (Request $request) {
        return response()->json([
            'user' => $request->user(),
        ]);
    });

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);

    Route::post('/profile/avatar', [ProfileController::class, 'avatar']);

    Route::patch('/profile/avatar/preset', [ProfileController::class, 'presetAvatar']);

    Route::get('/friends',[FriendController::class, 'index']);

    Route::post('/friends',[FriendController::class, 'store']);

    Route::delete('/friends/{friend}',[FriendController::class, 'destroy']);
    
});