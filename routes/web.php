<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/login', function () {
    return response()->json([
        'title' => 'Unauthenticated',
        'status' => 401,
        'detail' => 'Authentication required.'
    ], 401);
})->name('login');
