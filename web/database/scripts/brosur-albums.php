<?php

/**
 * Panel kanan: ganti album "Brosur Online" dengan tiga album Brosur Hukum, Pidana, dan Perdata.
 * "Brosur Online" hanya disembunyikan (status 0), gambarnya tidak dihapus. Album baru diisi lewat admin Galeri.
 * Jalankan: php artisan tinker database/scripts/brosur-albums.php
 */

use Illuminate\Support\Facades\DB;

DB::table('group')->where('nama', 'Brosur Online')->update(['status' => 0]);

foreach (['Brosur Hukum', 'Brosur Pidana', 'Brosur Perdata'] as $i => $name) {
    if (! DB::table('group')->where('nama', $name)->exists()) {
        DB::table('group')->insert(['nama' => $name, 'status' => 1, 'position' => 'sidebar', 'effect' => 'slider1', 'sort' => 3 + $i]);
    }
}

echo 'Album brosur siap.'.PHP_EOL;
