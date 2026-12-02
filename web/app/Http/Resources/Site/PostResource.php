<?php

declare(strict_types=1);

namespace App\Http\Resources\Site;

use App\Enums\PostCategory;
use App\Models\GalleryItem;
use App\Models\Post;
use App\Support\ContentHtml;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Detail berita/artikel/pengumuman.
 *
 * @mixin Post
 */
class PostResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $isNews = $this->isNews();
        $album = $this->relationLoaded('album') ? $this->album : null;

        return [
            'id' => $this->id_post,
            'title' => $this->title,
            'url' => PostCardResource::urlFor($this->resource),
            'category' => $this->kategori,
            'categoryLabel' => PostCategory::labelFor($this->kategori) ?? 'Pengumuman',
            'isNews' => $isNews,
            'date' => $this->date_post?->toIso8601String(),
            'updatedAt' => $this->last_update?->toIso8601String(),
            'image' => $isNews ? $this->imageUrl() : null,
            'attachment' => $isNews ? null : PostCardResource::attachmentFor($this->resource),
            'content' => ContentHtml::normalize($this->deskripsi),
            'description' => ContentHtml::excerpt($this->deskripsi_seo ?: $this->deskripsi, 160),
            'hits' => (int) $this->hits,
            'gallery' => $album !== null && $album->status === 1
                ? $album->items->map(static fn (GalleryItem $item): array => (new GalleryItemResource($item))->resolve())->values()->all()
                : [],
        ];
    }
}
