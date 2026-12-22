<?php

/*
| Website publik. Controller: App\Http\Controllers\Site. Halaman React: resources/js/pages/site.
| URL lama (website sebelumnya) tetap didukung agar menu di database & tautan yang sudah
| terindeks mesin pencari tidak putus.
| ShareSiteData membagikan data layout (menu, kontak, media sosial) sebagai prop `site`.
*/

use App\Http\Controllers\Site\AnnouncementController;
use App\Http\Controllers\Site\ContactController;
use App\Http\Controllers\Site\EmployeeController;
use App\Http\Controllers\Site\FaqController;
use App\Http\Controllers\Site\GalleryController;
use App\Http\Controllers\Site\HomeController;
use App\Http\Controllers\Site\IntegrityZoneController;
use App\Http\Controllers\Site\LegacyImageController;
use App\Http\Controllers\Site\NewsController;
use App\Http\Controllers\Site\PageController;
use App\Http\Controllers\Site\ScheduleController;
use App\Http\Controllers\Site\ServiceIndexController;
use App\Http\Controllers\Site\SearchController;
use App\Http\Controllers\Site\SitemapController;
use App\Http\Controllers\Site\VideoController;
use App\Http\Middleware\ShareSiteData;
use Illuminate\Support\Facades\Route;

// Peta situs untuk mesin pencari (dirujuk dari public/robots.txt).
Route::get('sitemap.xml', SitemapController::class)->name('sitemap');

Route::middleware(ShareSiteData::class)->group(function (): void {
    Route::middleware('track.visit')->group(function (): void {
        // Beranda. Query lama `/?post=slug`, `/?page=id` dan `/?q=` diarahkan ke URL baru di controller.
        Route::get('/', [HomeController::class, 'index'])->name('home');

        Route::get('berita', [NewsController::class, 'index'])->name('news.index');
        // {id} = id post atau md5(id) seperti tautan website lama (diarahkan 301 ke URL kanonis).
        Route::get('berita/detail/{slug}/{id?}', [NewsController::class, 'show'])->where('id', '[0-9]+|[a-fA-F0-9]{32}')->name('news.show');

        Route::get('pengumuman', [AnnouncementController::class, 'index'])->name('announcements.index');
        Route::get('pengumuman/detail/{slug}/{id?}', [AnnouncementController::class, 'show'])->where('id', '[0-9]+|[a-fA-F0-9]{32}')->name('announcements.show');

        Route::get('halaman/{page}/{slug?}', [PageController::class, 'show'])->whereNumber('page')->name('pages.show');

        Route::get('pegawai', [EmployeeController::class, 'index'])->name('employees.index');
        Route::get('tentang-pengadilan/pegawai/kategori/{category}', [EmployeeController::class, 'category'])->whereNumber('category')->name('employees.category');
        Route::get('tentang-pengadilan/profil-role-model', [EmployeeController::class, 'roleModels'])->name('employees.role-models');
        Route::get('tentang-pengadilan/profil-agen-perubahan', [EmployeeController::class, 'changeAgents'])->name('employees.change-agents');

        Route::get('indeks-pelayanan-publik', ServiceIndexController::class)->name('service-index');

        Route::get('galeri', [GalleryController::class, 'index'])->name('gallery.index');
        Route::get('galeri/{album}/{slug?}', [GalleryController::class, 'show'])->whereNumber('album')->name('gallery.show');

        Route::get('video', [VideoController::class, 'index'])->name('videos.index');
        Route::get('faq', [FaqController::class, 'index'])->name('faq.index');
        Route::get('reformasi-birokrasi/zona-integritas', [IntegrityZoneController::class, 'index'])->name('integrity-zone.index');
        Route::get('hubungi-kami', [ContactController::class, 'index'])->name('contact.index');
        Route::get('pencarian', [SearchController::class, 'index'])->name('search');
        Route::get('jadwal-sidang', [ScheduleController::class, 'index'])->name('schedule.index');
    });

    // Data JSON jadwal sidang (navigasi tanggal di beranda). Tidak dihitung sebagai kunjungan.
    Route::get('berita/lainnya', [NewsController::class, 'more'])->middleware('throttle:60,1')->name('news.more');
    Route::get('jadwal-sidang/data',[ScheduleController::class, 'data'])->middleware('throttle:60,1')->name('schedule.data');

    // URL lama → URL baru.
    Route::redirect('beranda', '/', 301);
    Route::redirect('berita/berita-terkini', '/berita', 301);
    Route::redirect('berita/video', '/video', 301);
    Route::redirect('layanan-publik/pengumuman', '/pengumuman', 301);
    Route::get('layanan-publik/pengumuman/kategori/{kategori}', [AnnouncementController::class, 'legacyCategory'])->whereNumber('kategori');
    Route::redirect('hubungi-kami/alamat', '/hubungi-kami', 301);
    Route::redirect('hubungi-kami/sosial-media', '/hubungi-kami', 301);
    Route::get('page/{key}', [PageController::class, 'legacy'])->name('pages.legacy');
    // Gambar relatif lama "images/..." di konten HTML → file bernama sama di server media (uploads/terkini), selain itu 404.
    Route::get('images/{path}', LegacyImageController::class)->where('path', '.*')->name('legacy.images');
    // {id} = id halaman atau md5(id) seperti tautan website lama.
    Route::get('{section}/{slug}/{id}', [PageController::class, 'legacySection'])
        ->where('section', 'tentang-pengadilan|layanan-publik|layanan-hukum|hubungi-kami|reformasi-birokrasi')
        ->where('id', '[0-9]+|[a-fA-F0-9]{32}');
});
