<?php

use App\Http\Controllers\Api\EnquiryStatusController;
use App\Http\Controllers\Public\SearchController;
use App\Http\Middleware\EnsureUserIsActive;
use Illuminate\Support\Facades\Route;

/*
| JSON endpoints. Registered with the "web" middleware group (see bootstrap/app.php),
| so they use the session cookie and CSRF protection rather than API tokens.
*/

// Public: product suggestions for the search sheet and enquiry product picker.
Route::get('/products/suggest', [SearchController::class, 'suggest'])->middleware('throttle:search')->name('products.suggest');

// Authenticated admin operations.
Route::middleware(['auth', EnsureUserIsActive::class])->prefix('admin')->name('admin.')->group(function () {
    Route::patch('/enquiries/{enquiry}/status', EnquiryStatusController::class)->name('enquiries.status');
});
