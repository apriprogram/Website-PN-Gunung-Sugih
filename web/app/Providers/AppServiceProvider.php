<?php

namespace App\Providers;

use App\Support\SiteCache;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Tangkap lazy loading (N+1) saat pengembangan.
        Model::preventLazyLoading(! $this->app->isProduction());

        // Produksi dengan APP_URL https: semua URL yang dibuat Laravel memakai https, juga bila server asal
        // menerima koneksi HTTP biasa dari proxy (mis. Cloudflare).
        if ($this->app->isProduction() && str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }

        // Perubahan konten dari panel admin langsung mengosongkan cache website.
        SiteCache::registerModelListeners();
    }
}
