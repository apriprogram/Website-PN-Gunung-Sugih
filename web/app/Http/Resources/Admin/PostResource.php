<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Enums\PostCategory;
use App\Enums\PublishStatus;
use App\Models\Post;
use App\Support\ContentHtml;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Berita & artikel untuk panel admin.
 * `content` = HTML mentah untuk editor; `contentHtml` = HTML yang tautan lamanya sudah disesuaikan (untuk modal Lihat).
 * Keduanya hanya ada bila kolom `deskripsi` ikut dimuat (tidak dimuat di tabel index).
 *
 * @mixin Post
 */
class PostResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_post,
            'title' => $this->title,
            'slug' => $this->title_slug,
            'category' => $this->kategori,
            'categoryLabel' => $this->categoryLabel(),
            'status' => (int) $this->status,
            'statusLabel' => PublishStatus::labelFor((int) $this->status),
            'image' => $this->image,
            'imageUrl' => $this->imageUrl(),
            'hits' => (int) $this->hits,
            'datePost' => $this->date_post?->toIso8601String(),
            // Tanggal kalender tanpa zona waktu: dipakai form & tampilan agar tidak bergeser di zona waktu browser lain.
            'datePostDate' => $this->date_post?->toDateString(),
            'lastUpdate' => $this->last_update?->toIso8601String(),
            'seoDescription' => $this->whenHas('deskripsi_seo'),
            'content' => $this->whenHas('deskripsi'),
            'contentHtml' => $this->whenHas('deskripsi', fn (): string => ContentHtml::normalize($this->deskripsi)),
            'author' => $this->whenLoaded('writer', fn (): ?string => $this->writer?->displayName()),
            'publicUrl' => $this->publicUrl(),
        ];
    }

    protected function categoryLabel(): string
    {
        return PostCategory::labelFor($this->kategori) ?? 'Tanpa kategori';
    }

    protected function publicUrl(): string
    {
        return route('news.show', ['slug' => $this->title_slug ?: 'berita', 'id' => $this->id_post]);
    }
}
