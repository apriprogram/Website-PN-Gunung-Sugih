<?php

declare(strict_types=1);

namespace App\Http\Resources\Site;

use App\Models\Page;
use App\Models\PageFile;
use App\Support\ContentHtml;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Halaman statis beserta lampiran dokumen.
 *
 * @mixin Page
 */
class PageResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_pages,
            'title' => $this->judul,
            'url' => route('pages.show', ['page' => $this->id_pages, 'slug' => $this->slug()], false),
            'content' => ContentHtml::normalize($this->deskripsi),
            'description' => ContentHtml::excerpt($this->deskripsi_seo ?: $this->deskripsi, 160),
            'image' => $this->imageUrl(),
            'hits' => (int) $this->hits,
            'updatedAt' => ($this->last_update ?? $this->date_post)?->toIso8601String(),
            'files' => $this->relationLoaded('files')
                ? $this->files->map(static fn (PageFile $file): array => [
                    'id' => $file->id_files,
                    'name' => $file->nm_files,
                    'url' => $file->url(),
                    'extension' => strtolower(pathinfo((string) $file->nm_files, PATHINFO_EXTENSION)),
                    'date' => $file->date_upload?->toIso8601String(),
                ])->filter(static fn (array $file): bool => $file['url'] !== null)->values()->all()
                : [],
        ];
    }
}
