<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\Post;
use App\Support\ContentHtml;
use Illuminate\Http\Request;

/**
 * Pengumuman untuk panel admin. Sama dengan PostResource, ditambah info lampiran (kolom `image`,
 * folder `uploads/publikasi`) dan tautan publik ke halaman pengumuman.
 *
 * @mixin Post
 */
class AnnouncementResource extends PostResource
{
    private const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $file = trim((string) $this->image);
        $extension = $file !== '' && $file !== '-' ? strtolower(pathinfo($file, PATHINFO_EXTENSION)) : null;
        $isImage = in_array($extension, self::IMAGE_EXTENSIONS, true);
        $contentImage = $this->resource->getAttribute('first_image_html') ?? ($this->resource->hasAttribute('deskripsi') ? $this->deskripsi : null);

        return [
            // Thumbnail tabel: lampiran bila berupa gambar, selain itu gambar pertama di isi pengumuman.
            'thumbnailUrl' => $isImage ? $this->imageUrl() : ContentHtml::firstImage($contentImage),
            ...parent::toArray($request),
            'attachment' => $extension !== null ? basename($file) : null,
            'attachmentUrl' => $this->imageUrl(),
            'attachmentExtension' => $extension ?: null,
            'attachmentIsImage' => $isImage,
        ];
    }

    protected function publicUrl(): string
    {
        return route('announcements.show', ['slug' => $this->title_slug ?: 'pengumuman', 'id' => $this->id_post]);
    }
}
