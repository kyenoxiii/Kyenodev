<?php

use App\Http\Controllers\ProjectInquiryController;
use App\Http\Middleware\EnsureAllowedFrontendOrigin;
use Illuminate\Support\Facades\Route;

Route::post('/inquiries', [ProjectInquiryController::class, 'store'])
    ->middleware([EnsureAllowedFrontendOrigin::class, 'throttle:5,1'])
    ->name('api.inquiries.store');
