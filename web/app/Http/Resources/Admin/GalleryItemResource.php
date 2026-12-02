<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\GalleryItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin GalleryItem */
class GalleryItemResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $title = trim((string) $this->title);

        return [
            'id' => $this->id_media,
            'albumId' => $this->group,
            // Data lama memakai "-" untuk foto tanpa judul.
            'title' => $title === '-' ? '' : $title,
            'description' => $this->description,
            'link' => $this->link,
            'image' => $this->image,
            'imageUrl' => $this->imageUrl(),
            'dateUpload' => $this->date_upload?->toIso8601String(),
        ];
    }
}
