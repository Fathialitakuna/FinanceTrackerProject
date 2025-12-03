<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthenticationController;
use App\Http\Controllers\PemasukanController;
use App\Http\Controllers\PengeluaranController;
use App\Http\Controllers\OverviewController;
use App\Http\Controllers\KategoriController;
use App\Http\Controllers\SchedulerController;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// 🔐 Auth routes
    Route::post('/register', [AuthenticationController::class, 'register']);
    Route::post('/login', [AuthenticationController::class, 'login']);

// 📊 Overview (ringkasan dashboard)
    Route::middleware('auth:sanctum')->get('/overview', [OverviewController::class, 'index']);

// 💰 CRUD untuk pemasukan & pengeluaran
    Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('pemasukan', PemasukanController::class);
    Route::apiResource('pengeluaran', PengeluaranController::class);
    // Route::apiResource('kategori', KategoriController::class);
});

// 🗂️ CRUD untuk kategori
    Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('kategori', KategoriController::class);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/scheduler', [SchedulerController::class, 'index']);
    Route::post('/scheduler', [SchedulerController::class, 'store']);
    Route::get('/scheduler/{id}', [SchedulerController::class, 'show']);
    Route::put('/scheduler/{id}', [SchedulerController::class, 'update']);
    Route::delete('/scheduler/{id}', [SchedulerController::class, 'destroy']);
});