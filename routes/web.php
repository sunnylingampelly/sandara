<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\Admin\Auth\LoginController;
use App\Http\Controllers\Public;
use App\Http\Middleware\EnsureUserIsActive;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public website
|--------------------------------------------------------------------------
*/
Route::get('/', Public\HomeController::class)->name('home');

Route::controller(Public\ProductController::class)->group(function () {
    Route::get('/products', 'index')->name('products.index');
    Route::get('/products/category/{category:slug}', 'category')->name('products.category');
    Route::get('/products/{product:slug}', 'show')->name('products.show');
});

Route::get('/brands', [Public\BrandController::class, 'index'])->name('brands.index');
Route::get('/brands/{brand:slug}', [Public\BrandController::class, 'show'])->name('brands.show');

Route::controller(Public\PageController::class)->group(function () {
    Route::get('/about', 'about')->name('about');
    Route::get('/team', 'team')->name('team');
    Route::get('/certificates', 'certificates')->name('certificates');
    Route::get('/achievements', 'achievements')->name('achievements');
    Route::get('/global-presence', 'globalPresence')->name('global-presence');
    Route::get('/gallery', 'gallery')->name('gallery');
    Route::get('/brand-guidelines', 'brandGuidelines')->name('brand-guidelines');
    Route::get('/more', 'more')->name('more');
    Route::get('/credits', 'credits')->name('credits');
});

Route::get('/press-releases', [Public\PressReleaseController::class, 'index'])->name('press.index');
Route::get('/press-releases/{pressRelease:slug}', [Public\PressReleaseController::class, 'show'])->name('press.show');

Route::get('/contact', [Public\ContactController::class, 'contact'])->name('contact');
Route::get('/quote', [Public\ContactController::class, 'quote'])->name('quote');
Route::post('/enquiries', [Public\EnquiryController::class, 'store'])->middleware('throttle:enquiries')->name('enquiries.store');

Route::get('/search', [Public\SearchController::class, 'index'])->middleware('throttle:search')->name('search');
Route::get('/sitemap.xml', [Public\SitemapController::class, 'sitemap'])->name('sitemap');
Route::get('/robots.txt', [Public\SitemapController::class, 'robots'])->name('robots');

/*
|--------------------------------------------------------------------------
| Administration
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->group(function () {
    Route::middleware('guest')->group(function () {
        Route::get('/login', [LoginController::class, 'create'])->name('login');
        Route::post('/login', [LoginController::class, 'store'])->middleware('throttle:login');
    });

    Route::middleware(['auth', EnsureUserIsActive::class])->name('admin.')->group(function () {
        Route::post('/logout', [LoginController::class, 'destroy'])->name('logout');
        Route::get('/', Admin\DashboardController::class)->name('dashboard');

        Route::get('/enquiries', [Admin\EnquiryController::class, 'index'])->name('enquiries.index');
        Route::get('/enquiries/export', [Admin\EnquiryController::class, 'export'])->name('enquiries.export');
        Route::get('/enquiries/{enquiry}', [Admin\EnquiryController::class, 'show'])->name('enquiries.show');
        Route::patch('/enquiries/{enquiry}', [Admin\EnquiryController::class, 'update'])->name('enquiries.update');
        Route::delete('/enquiries/{enquiry}', [Admin\EnquiryController::class, 'destroy'])->name('enquiries.destroy');
        Route::post('/enquiries/{enquiry}/notes', [Admin\EnquiryController::class, 'storeNote'])->name('enquiries.notes.store');

        Route::get('/settings', [Admin\SettingController::class, 'edit'])->name('settings.edit');
        Route::post('/settings', [Admin\SettingController::class, 'update'])->name('settings.update');

        Route::get('/profile', [Admin\ProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [Admin\ProfileController::class, 'update'])->name('profile.update');
        Route::put('/profile/password', [Admin\ProfileController::class, 'password'])->name('profile.password');

        $resources = [
            'products' => Admin\ProductController::class,
            'categories' => Admin\CategoryController::class,
            'brands' => Admin\BrandController::class,
            'team' => Admin\TeamMemberController::class,
            'certificates' => Admin\CertificateController::class,
            'achievements' => Admin\AchievementController::class,
            'offices' => Admin\OfficeController::class,
            'press-releases' => Admin\PressReleaseController::class,
            'gallery' => Admin\GalleryItemController::class,
            'pages' => Admin\PageController::class,
            'users' => Admin\UserController::class,
        ];
        foreach ($resources as $uri => $controller) {
            Route::get("/{$uri}", [$controller, 'index'])->name("{$uri}.index");
            Route::get("/{$uri}/create", [$controller, 'create'])->name("{$uri}.create");
            Route::post("/{$uri}", [$controller, 'store'])->name("{$uri}.store");
            Route::get("/{$uri}/{id}/edit", [$controller, 'edit'])->whereNumber('id')->name("{$uri}.edit");
            // POST is accepted alongside PUT because browsers can only send files with multipart POST.
            Route::match(['put', 'post'], "/{$uri}/{id}", [$controller, 'update'])->whereNumber('id')->name("{$uri}.update");
            Route::delete("/{$uri}/{id}", [$controller, 'destroy'])->whereNumber('id')->name("{$uri}.destroy");
        }
    });
});

// Legal pages and any extra pages created in the admin (e.g. /shipping-terms).
// Registered last so every other route wins.
Route::get('/{slug}', [Public\PageController::class, 'show'])
    ->where('slug', '[a-z0-9]+(?:-[a-z0-9]+)*')
    ->name('pages.show');
