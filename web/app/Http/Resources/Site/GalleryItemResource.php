<?php

declare(strict_types=1);

namespace App\Http\Resources\Site;

use App\Models\GalleryItem;
use App\Support\ContentHtml;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Foto galeri.
 *
 * @mixin GalleryItem
 */
class GalleryItemResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $link = trim((string) $this->link);
        $title = trim((string) $this->title);

        return [
            'id' => $this->id_media,
            'title' => $title !== '' && $title !== '-' ? $title : null,
            'image' => $this->imageUrl(),
            'description' => ContentHtml::excerpt($this->description, 300) ?: null,
            'link' => $link !== '' && $link !== '#' ? ContentHtml::rewriteUrl($link) : null,
            'date' => $this->date_upload?->toIso8601String(),
        ];
    }
}
