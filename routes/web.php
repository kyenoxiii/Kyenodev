<?php

use App\Http\Controllers\ProjectInquiryController;
use App\Http\Middleware\EnsureSameOriginInquiry;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/intro-video', function () {
    $video = public_path('Images/1.mp4');

    abort_unless(is_file($video) && is_readable($video), 404);

    return response()->file($video, ['Content-Type' => 'video/mp4']);
})->name('intro-video');

Route::post('/inquiries', [ProjectInquiryController::class, 'store'])
    ->middleware([EnsureSameOriginInquiry::class, 'throttle:5,1'])
    ->name('inquiries.store');

Route::get('/inquiries/{inquiry}/pdf', [ProjectInquiryController::class, 'download'])
    ->middleware('signed')
    ->name('inquiries.download');
