<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Album;
use App\Models\ContactService;
use App\Models\Employee;
use App\Models\EmployeeCategory;
use App\Models\Faq;
use App\Models\GalleryItem;
use App\Models\IntegrityZone;
use App\Models\NavigationMenu;
use App\Models\Page;
use App\Models\PageFile;
use App\Models\Post;
use App\Models\SocialMedia;
use App\Models\Slide;
use App\Models\Video;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

/**
 * Cache data website publik & dashboard. Dikosongkan otomatis setiap kali model konten
 * disimpan/dihapus (didaftarkan di AppServiceProvider), sehingga perubahan dari panel admin langsung tampil.
 */
final class SiteCache
{
    /** Kunci cache yang dipakai website publik dan dashboard admin. */
    public const KEYS = [
        'site:home',
        'site:menu',
        'site:page-titles',
        'site:services',
        'site:social',
        'site:schedule',
        'site:sitemap',
        'site:innovations:v2',
        'site:quick-links:v2',
        'admin-dashboard:counts',
    ];

    /** @var list<class-string<Model>> */
    public const MODELS = [
        Post::class, Page::class, PageFile::class, NavigationMenu::class, Slide::class, Video::class,
        Album::class, GalleryItem::class, Employee::class, EmployeeCategory::class, Faq::class,
        ContactService::class, SocialMedia::class, IntegrityZone::class,
    ];

    /**
     * Kosongkan cache website & dashboard. Dipanggil otomatis oleh event model; untuk penulisan lewat
     * query builder (mis. `Model::query()->update()` saat mengurutkan) panggil manual setelah transaksi selesai.
     */
    public static function flush(): void
    {
        foreach (self::KEYS as $key) {
            Cache::forget($key);
        }

        // Grafik publikasi dashboard memakai kunci per bulan awal rentang 12 bulan.
        Cache::forget('admin-dashboard:monthly:'.now()->startOfMonth()->subMonths(11)->format('Y-m'));
    }

    public static function registerModelListeners(): void
    {
        foreach (self::MODELS as $model) {
            $model::saved(static fn () => self::flush());
            $model::deleted(static fn () => self::flush());
        }
    }
}
