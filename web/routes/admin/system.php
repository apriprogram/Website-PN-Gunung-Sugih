<?php

/*
| Modul sistem & informasi (prefix /admin, nama rute admin.*). Controller: App\Http\Controllers\Admin\System.
| `show` mengembalikan JSON untuk modal "Lihat data".
*/

use App\Http\Controllers\Admin\System\ActivityController;
use App\Http\Controllers\Admin\System\ContactServiceController;
use App\Http\Controllers\Admin\System\FaqController;
use App\Http\Controllers\Admin\System\IntegrityZoneController;
use App\Http\Controllers\Admin\System\MediaDriveController;
use App\Http\Controllers\Admin\System\NavigationMenuController;
use App\Http\Controllers\Admin\System\ProfileController;
use App\Http\Controllers\Admin\System\SocialMediaController;
use App\Http\Controllers\Admin\System\UserController;
use App\Http\Controllers\Admin\System\ServiceIndexController;
use App\Http\Controllers\Admin\System\WorkHoursController;
use Illuminate\Support\Facades\Route;

Route::resource('faqs', FaqController::class);
Route::resource('menus', NavigationMenuController::class);
Route::resource('contact-services', ContactServiceController::class);
Route::resource('integrity-zones', IntegrityZoneController::class)->only(['index', 'show', 'edit', 'update']);
Route::resource('users', UserController::class);

Route::get('social-media', [SocialMediaController::class, 'edit'])->name('social-media.edit');
Route::put('social-media', [SocialMediaController::class, 'update'])->name('social-media.update');
Route::get('work-hours', [WorkHoursController::class, 'edit'])->name('work-hours.edit');
Route::put('work-hours', [WorkHoursController::class, 'update'])->name('work-hours.update');
Route::get('service-index', [ServiceIndexController::class, 'edit'])->name('service-index.edit');
Route::put('service-index', [ServiceIndexController::class, 'update'])->name('service-index.update');

// Halaman "Tentang": struktur website, fitur, dan developer (statis).
Route::inertia('about', 'admin/system/about')->name('about');

// Media manager di subdomain media (wajib login CMS).
Route::get('media-drive', MediaDriveController::class)->name('media-drive');

Route::get('activities',[ActivityController::class, 'index'])->name('activities.index');

Route::get('profile', [ProfileController::class, 'edit'])->name('profile.edit');
Route::put('profile', [ProfileController::class, 'update'])->name('profile.update');
Route::put('profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password');
