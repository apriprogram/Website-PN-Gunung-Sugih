<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Enums\AlbumEffect;
use App\Enums\AlbumPosition;
use App\Models\Album;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Album */
class AlbumResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        // Data lama kadang menyimpan NULL untuk posisi/efek; anggap nilai bawaan.
        $position = AlbumPosition::tryFrom((string) $this->position) ?? AlbumPosition::None;
        $effect = AlbumEffect::tryFrom((string) $this->effect) ?? AlbumEffect::None;

        return [
            'id' => $this->id,
            'name' => (string) $this->nama,
            'status' => (int) $this->status,
            'visible' => (int) $this->status === 1,
            'position' => $position->value,
            'positionLabel' => $position->label(),
            'effect' => $effect->value,
            'effectLabel' => $effect->label(),
            'sort' => $this->sort,
            'itemsCount' => $this->whenCounted('items'),
            'coverUrl' => $this->whenLoaded('cover', fn (): ?string => $this->cover?->imageUrl()),
            'items' => GalleryItemResource::collection($this->whenLoaded('items')),
        ];
    }
}
