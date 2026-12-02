<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Models\Page;
use App\Models\Post;
use Illuminate\Support\Str;

/** Pembuat data uji website publik (tabel legacy, tanpa factory). */
trait SiteTestHelpers
{
    protected function makePost(array $attributes = []): Post
    {
        $title = $attributes['title'] ?? 'Berita '.Str::random(6);

        return Post::query()->create([
            'title' => $title,
            'title_slug' => Str::slug($title),
            'deskripsi' => '<p>Isi '.$title.'</p>',
            'kategori' => 2,
            'status' => 1,
            'hits' => 0,
            'date_post' => now(),
            'last_update' => now(),
            ...$attributes,
        ]);
    }

    protected function makePage(array $attributes = []): Page
    {
        return Page::query()->create([
            'judul' => 'Halaman '.Str::random(6),
            'deskripsi' => '<p>Konten halaman</p>',
            'status' => 1,
            'hits' => 0,
            'date_post' => now(),
            'last_update' => now(),
            ...$attributes,
        ]);
    }
}
