<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json(['status' => 'ok']);
});

Route::get('/status', function () {
    $startTime = microtime(true);
    $dbStatus = 'down';
    $dbLatencyMs = null;

    try {
        DB::connection()->getPdo();
        $dbStatus = 'healthy';
        $dbLatencyMs = round((microtime(true) - $startTime) * 1000, 2);
    } catch (\Throwable $e) {
        $dbStatus = 'unreachable: ' . $e->getMessage();
    }

    $isHealthy = ($dbStatus === 'healthy');

    return response()->json([
        'status' => $isHealthy ? 'operational' : 'degraded',
        'timestamp' => now()->toIso8601String(),
        'services' => [
            'api_gateway' => 'healthy',
            'auth_service' => 'healthy',
            'database' => [
                'status' => $dbStatus,
                'latency_ms' => $dbLatencyMs
            ]
        ]
    ], $isHealthy ? 200 : 503);
});
