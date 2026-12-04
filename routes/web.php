<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/intro-video', function () {
    $video = public_path('Images/1.mp4');

    abort_unless(is_file($video) && is_readable($video), 404);

    return response()->file($video, ['Content-Type' => 'video/mp4']);
})->name('intro-video');
