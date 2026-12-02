<?php

/*
| Modul konten (prefix /admin, nama rute admin.*). Controller: App\Http\Controllers\Admin\Content.
| `show` mengembalikan JSON untuk modal "Lihat data".
*/

use App\Http\Controllers\Admin\Content\AnnouncementController;
use App\Http\Controllers\Admin\Content\EditorImageController;
use App\Http\Controllers\Admin\Content\PageController;
use App\Http\Controllers\Admin\Content\PageFileController;
use App\Http\Controllers\Admin\Content\PostController;
use Illuminate\Support\Facades\Route;

// Berita & artikel (tb_post kategori 1–2).
// Unggah gambar dari editor isi konten (berita, pengumuman, halaman).
Route::post('editor/images', EditorImageController::class)->middleware('throttle:30,1')->name('editor.images');

Route::patch('posts/{post}/status', [PostController::class, 'toggleStatus'])->name('posts.status');
Route::resource('posts', PostController::class);

// Pengumuman (tb_post kategori 4–11).
Route::patch('announcements/{announcement}/status', [AnnouncementController::class, 'toggleStatus'])->name('announcements.status');
Route::resource('announcements', AnnouncementController::class);

// Halaman statis + lampiran dokumen (tb_pages, tb_files).
Route::patch('pages/{page}/status', [PageController::class, 'toggleStatus'])->name('pages.status');
Route::resource('pages', PageController::class);
Route::post('pages/{page}/files', [PageFileController::class, 'store'])->name('pages.files.store');
Route::delete('pages/{page}/files/{file}', [PageFileController::class, 'destroy'])->name('pages.files.destroy')->scopeBindings();
