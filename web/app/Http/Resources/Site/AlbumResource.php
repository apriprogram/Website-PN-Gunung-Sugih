<?php

declare(strict_types=1);

namespace App\Http\Resources\Site;

use App\Models\Album;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Album galeri: sampul (foto terbaru) dan jumlah foto.
 *
 * @mixin Album
 */
class AlbumResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->nama,
            'url' => route('gallery.show', ['album' => $this->id, 'slug' => $this->slug()], false),
            'cover' => $this->relationLoaded('cover') ? $this->cover?->imageUrl() : null,
            'count' => (int) ($this->items_count ?? 0),
        ];
    }
}
