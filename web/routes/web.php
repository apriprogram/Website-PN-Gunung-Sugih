<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Middleware\EnsureUserIsActive;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Panel admin
|--------------------------------------------------------------------------
| Rute modul dipisah per kelompok agar tiap kelompok bisa dikerjakan terpisah:
| - routes/admin/content.php : berita & artikel, pengumuman, halaman
| - routes/admin/media.php   : pegawai, slideshow, galeri, video
| - routes/admin/system.php  : FAQ, navigasi, media sosial, layanan kontak, zona integritas,
|                              pengguna, log aktivitas, profil
| Website publik ada di routes/public.php.
*/

Route::prefix('admin')->group(function (): void {
    Route::middleware('guest')->group(function (): void {
        Route::get('login', [LoginController::class, 'create'])->name('login');
        Route::post('login', [LoginController::class, 'store'])->middleware('throttle:10,1')->name('login.store');
    });

    Route::middleware(['auth', EnsureUserIsActive::class])->name('admin.')->group(function (): void {
        Route::post('logout', [LoginController::class, 'destroy'])->name('logout');
        Route::get('/', DashboardController::class)->name('dashboard');

        require __DIR__.'/admin/content.php';
        require __DIR__.'/admin/media.php';
        require __DIR__.'/admin/system.php';
    });
});

// Alamat login lama (CMS sebelumnya).
Route::redirect('/login', '/admin/login');
Route::redirect('/supercms', '/admin');

require __DIR__.'/public.php';
