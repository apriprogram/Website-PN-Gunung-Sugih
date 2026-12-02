<?php

declare(strict_types=1);

namespace App\Http\Resources\Site;

use App\Enums\PostCategory;
use App\Models\Post;
use App\Support\ContentHtml;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * Ringkasan berita/artikel/pengumuman untuk kartu & daftar.
 *
 * @mixin Post
 */
class PostCardResource extends JsonResource
{
    private const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $isNews = $this->isNews();

        return [
            'id' => $this->id_post,
            'title' => $this->title,
            'url' => self::urlFor($this->resource),
            'category' => $this->kategori,
            'categoryLabel' => PostCategory::labelFor($this->kategori) ?? 'Pengumuman',
            'date' => $this->date_post?->toIso8601String(),
            'image' => $isNews ? $this->imageUrl() : null,
            'attachment' => $isNews ? null : self::attachmentFor($this->resource),
            'excerpt' => ContentHtml::excerpt($this->deskripsi, 160),
            'hits' => (int) $this->hits,
        ];
    }

    /** URL publik: /berita/detail/{slug}/{id} atau /pengumuman/detail/{slug}/{id}. */
    public static function urlFor(Post $post): string
    {
        $slug = (string) $post->title_slug;
        if (preg_match('/^[A-Za-z0-9_-]+$/', $slug) !== 1) {
            $slug = Str::slug((string) $post->title) ?: 'detail';
        }

        return route($post->isNews() ? 'news.show' : 'announcements.show', ['slug' => Str::limit($slug, 150, ''), 'id' => $post->id_post], false);
    }

    /** @return array{url: string, name: string, extension: string, isImage: bool}|null */
    public static function attachmentFor(Post $post): ?array
    {
        $url = MediaUrl::for($post->image, 'publikasi');
        if ($url === null) {
            return null;
        }

        $name = basename((string) $post->image);
        $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));

        return [
            'url' => $url,
            'name' => $name,
            'extension' => $extension,
            'isImage' => in_array($extension, self::IMAGE_EXTENSIONS, true),
        ];
    }
}
