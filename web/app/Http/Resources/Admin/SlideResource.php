<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\Slide;
use App\Support\ContentHtml;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Slide */
class SlideResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => (string) $this->judul,
            'description' => $this->desc,
            'button' => $this->button,
            'buttonUrl' => $this->buttonUrl(),
            'sort' => $this->sort,
            'image' => $this->image,
            'imageUrl' => $this->imageUrl(),
            'userId' => $this->user_id,
            'dateTime' => $this->date_time?->toIso8601String(),
        ];
    }

    /** Tautan tombol siap klik. Data lama memakai placeholder `{url}` untuk domain sendiri. */
    private function buttonUrl(): ?string
    {
        $button = trim((string) $this->button);
        if ($button === '' || $button === '#') {
            return null;
        }

        $url = ContentHtml::rewriteUrl(str_replace('{url}', '', $button));

        return preg_match('#^(https?://|/)#i', $url) === 1 ? $url : null;
    }
}
