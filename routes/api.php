<?php

use App\Http\Controllers\Api\ChatController;
use Illuminate\Support\Facades\Route;

// Route::post('/chat', [ChatController::class, 'store'])->name('chat.store');
Route::post('/chat/stream', [ChatController::class, 'stream'])->name('chat.stream');
