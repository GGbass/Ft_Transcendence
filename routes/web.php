<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserProfileController;
use App\Http\Controllers\OAuthController;

Route::inertia('/', 'welcome')
    ->middleware('auth')
    ->name('home');

Route::middleware('auth')->get('/test-2fa', function () {
    return view('test-2fa');
})->name('test-2fa');

Route::get('/auth/{provider}/redirect', [OAuthController::class, 'redirect'])
    ->name('oauth.redirect');

Route::get('/auth/{provider}/callback', [OAuthController::class, 'callback'])
    ->name('oauth.callback');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('/dashboard', 'dashboard')
        ->name('dashboard');
});

Route::get('/user/{user}/profile', [UserProfileController::class, 'show'])
    ->middleware('auth')
    ->name('user.profile');

require __DIR__.'/settings.php';