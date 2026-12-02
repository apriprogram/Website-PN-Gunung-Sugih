<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site\Concerns;

use App\Models\Post;

/** Menemukan post terbit dari URL detail: id angka, md5(id) dari website lama, atau slug saja. */
trait FindsPublishedPost
{
    /**
     * @param  list<string>  $with
     * @return array{0: Post|null, 1: bool} [post, true bila URL memakai kunci md5 lama]
     */
    protected function findPublishedPost(string $slug, ?string $key, array $with = []): array
    {
        $query = Post::query()->published()->with($with);

        if ($key === null) {
            return [$query->where('title_slug', $slug)->first(), false];
        }

        if (ctype_digit($key)) {
            return [$query->whereKey((int) $key)->first(), false];
        }

        return [$query->whereRaw('MD5(id_post) = ?', [strtolower($key)])->first(), true];
    }
}
