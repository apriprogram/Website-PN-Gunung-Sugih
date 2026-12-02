<?php

/*
| Modul media & SDM (prefix /admin, nama rute admin.*). Controller: App\Http\Controllers\Admin\Media.
| `show` mengembalikan JSON untuk modal "Lihat data".
*/

use App\Http\Controllers\Admin\Media\AlbumController;
use App\Http\Controllers\Admin\Media\EmployeeCategoryController;
use App\Http\Controllers\Admin\Media\EmployeeController;
use App\Http\Controllers\Admin\Media\GalleryItemController;
use App\Http\Controllers\Admin\Media\InnovationController;
use App\Http\Controllers\Admin\Media\QuickLinkController;
use App\Http\Controllers\Admin\Media\SlideController;
use App\Http\Controllers\Admin\Media\VideoController;
use Illuminate\Support\Facades\Route;

// Pegawai + kategori pegawai (pegawai, kategori_pegawai).
Route::post('employees/reorder', [EmployeeController::class, 'reorder'])->name('employees.reorder');
Route::resource('employees', EmployeeController::class);
Route::resource('employee-categories', EmployeeCategoryController::class)->except(['show', 'create', 'edit']);

// Slide hero beranda (slideshow).
Route::post('slides/reorder', [SlideController::class, 'reorder'])->name('slides.reorder');
Route::resource('slides', SlideController::class);

// Galeri: album (group) + foto (tb_media).
Route::resource('albums', AlbumController::class);
Route::post('albums/{album}/items', [GalleryItemController::class, 'store'])->name('albums.items.store');
Route::put('albums/{album}/items/{item}', [GalleryItemController::class, 'update'])->name('albums.items.update')->scopeBindings();
Route::delete('albums/{album}/items/{item}', [GalleryItemController::class, 'destroy'])->name('albums.items.destroy')->scopeBindings();

// Inovasi satker (kartu beranda; disimpan di tb_media album khusus). Ubah lewat POST karena membawa file gambar.
Route::get('innovations', [InnovationController::class, 'index'])->name('innovations.index');
Route::post('innovations', [InnovationController::class, 'store'])->name('innovations.store');
Route::post('innovations/{innovation}', [InnovationController::class, 'update'])->name('innovations.update');
Route::delete('innovations/{innovation}', [InnovationController::class, 'destroy'])->name('innovations.destroy');

// Kartu aplikasi layanan di hero beranda (tb_media album khusus).
Route::get('quick-links', [QuickLinkController::class, 'index'])->name('quick-links.index');
Route::post('quick-links', [QuickLinkController::class, 'store'])->name('quick-links.store');
Route::put('quick-links/{quickLink}', [QuickLinkController::class, 'update'])->name('quick-links.update');
Route::delete('quick-links/{quickLink}', [QuickLinkController::class, 'destroy'])->name('quick-links.destroy');

// Video YouTube (video).
Route::resource('videos', VideoController::class);
