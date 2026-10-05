<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserProfileController;
use App\Http\Controllers\OAuthController;
use App\Http\Controllers\Settings\ProfileController;




Route::inertia('/', 'welcome')->name('home');

Route::middleware('auth')->get('/test-2fa', function () {
    return view('test-2fa');
})->name('test-2fa');

Route::get('/auth/{provider}/redirect', [OAuthController::class, 'redirect'])
    ->name('oauth.redirect');

Route::get('/auth/{provider}/callback', [OAuthController::class, 'callback'])
    ->name('oauth.callback');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::get('/debug-ssl', function () {
    return response()->json([
        'curl_cainfo' => ini_get('curl.cainfo'),
        'openssl_cafile' => ini_get('openssl.cafile'),
        'php_ini' => php_ini_loaded_file(),
        'sapi' => php_sapi_name(),
        'php_version' => PHP_VERSION,
    ]);
});

Route::get('/user/{user}/profile', [UserProfileController::class, 'show'])->middleware('auth')->name('user.profile');
Route::post('/settings/avatar', [ProfileController::class, 'avatar'])->middleware('auth')->name('profile.avatar');


Route::get('/auth/{provider}/redirect', [OAuthController::class, 'redirect'])->name('oauth.redirect');
Route::get('/auth/{provider}/callback', [OAuthController::class, 'callback'])->name('oauth.callback');
require __DIR__.'/settings.php';
