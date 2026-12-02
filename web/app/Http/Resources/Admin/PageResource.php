<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Enums\PublishStatus;
use App\Models\NavigationMenu;
use App\Models\Page;
use App\Support\ContentHtml;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Halaman statis untuk panel admin. `content` (HTML mentah, untuk editor) dan `contentHtml`
 * (tautan lama disesuaikan, untuk modal Lihat) hanya ada bila kolom `deskripsi` dimuat.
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
            'status' => (int) $this->status,
            'statusLabel' => PublishStatus::labelFor((int) $this->status),
            'hits' => (int) $this->hits,
            'datePost' => $this->date_post?->toIso8601String(),
            'lastUpdate' => $this->last_update?->toIso8601String(),
            'seoDescription' => $this->whenHas('deskripsi_seo'),
            'content' => $this->whenHas('deskripsi'),
            'contentHtml' => $this->whenHas('deskripsi', fn (): string => ContentHtml::normalize($this->deskripsi)),
            'author' => $this->whenLoaded('writer', fn (): ?string => $this->writer?->displayName()),
            'menus' => $this->whenLoaded('menus', fn (): array => $this->menus
                ->map(static fn (NavigationMenu $menu): array => [
                    'id' => $menu->id,
                    'name' => $menu->menu_name,
                    'active' => $menu->menu_status === 1,
                ])
                ->values()
                ->all()),
            'files' => $this->whenLoaded('files', fn (): array => PageFileResource::collection($this->files)->resolve($request)),
            'filesCount' => $this->whenCounted('files'),
            'publicUrl' => $this->url(),
            // Thumbnail tabel: gambar pertama di isi halaman (kolom `image` halaman tidak pernah terisi).
            'thumbnailUrl' => ContentHtml::firstImage($this->resource->getAttribute('first_image_html') ?? ($this->resource->hasAttribute('deskripsi') ? $this->deskripsi : null)),
        ];
    }
}
