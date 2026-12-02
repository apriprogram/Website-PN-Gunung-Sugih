<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Post;
use Illuminate\Support\Str;

/**
 * Slug unik untuk `tb_post.title_slug` (huruf kecil, dipisah tanda hubung).
 */
final class SlugGenerator
{
    public function forPost(string $title, ?int $ignoreId = null): string
    {
        $base = Str::limit(Str::slug($title), 180, '') ?: 'post';
        $slug = $base;
        $suffix = 2;

        while (
            Post::query()
                ->where('title_slug', $slug)
                ->when($ignoreId !== null, static fn ($q) => $q->where('id_post', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }
}
