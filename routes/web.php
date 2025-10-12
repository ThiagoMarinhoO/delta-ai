<?php

use Illuminate\Support\Facades\Route;

// Route::get('/', [\App\Http\Controllers\ChatController::class, 'index'])->name('home');
Route::inertia('/', 'home')->name('home');

Route::middleware('auth')->group(function () {
    Route::inertia('/dashboard', 'dashboard')->name('dashboard');
});

// API routes
Route::get('/api/chats', [\App\Http\Controllers\Api\ChatController::class, 'index'])->name('api.chats.index');

require __DIR__.'/chat.php';
require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
