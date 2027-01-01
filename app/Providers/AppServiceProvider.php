<?php

namespace App\Providers;

use App\Models\Achievement;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Certificate;
use App\Models\Enquiry;
use App\Models\GalleryItem;
use App\Models\Office;
use App\Models\Page;
use App\Models\PressRelease;
use App\Models\Product;
use App\Models\TeamMember;
use App\Models\User;
use App\Policies\ContentPolicy;
use App\Policies\EnquiryPolicy;
use App\Policies\PagePolicy;
use App\Policies\UserPolicy;
use App\Services\MediaService;
use App\Services\SettingsService;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(SettingsService::class);
        $this->app->singleton(MediaService::class);
    }

    public function boot(): void
    {
        Model::preventLazyLoading(! $this->app->isProduction());
        Model::preventSilentlyDiscardingAttributes(! $this->app->isProduction());

        if ($this->app->isProduction()) {
            URL::forceScheme('https');
        }

        foreach ([Product::class, Category::class, Brand::class, TeamMember::class, Certificate::class,
            Achievement::class, Office::class, PressRelease::class, GalleryItem::class] as $model) {
            Gate::policy($model, ContentPolicy::class);
        }
        Gate::policy(Page::class, PagePolicy::class);
        Gate::policy(Enquiry::class, EnquiryPolicy::class);
        Gate::policy(User::class, UserPolicy::class);

        foreach (['manage-content', 'manage-enquiries', 'manage-settings', 'manage-users'] as $ability) {
            Gate::define($ability, fn (User $user) => $user->hasAbility($ability));
        }

        RateLimiter::for('enquiries', fn (Request $request) => Limit::perMinute((int) config('sandara.enquiry_rate_limit', 5))->by($request->ip()));
        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(5)->by(strtolower((string) $request->input('email')).'|'.$request->ip()));
        RateLimiter::for('search', fn (Request $request) => Limit::perMinute(60)->by($request->ip()));
    }
}
