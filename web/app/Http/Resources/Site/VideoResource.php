<?php

declare(strict_types=1);

namespace App\Http\Resources\Site;

use App\Models\Video;
use App\Support\ContentHtml;
use App\Support\YouTube;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Video YouTube untuk carousel/galeri video.
 *
 * @mixin Video
 */
class VideoResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $youtubeId = $this->youtubeId();

        return [
            'id' => $this->id,
            'title' => $this->title ?: 'Video Pengadilan Negeri Gunung Sugih',
            'description' => ContentHtml::excerpt($this->content, 200) ?: null,
            'youtubeId' => $youtubeId,
            'thumbnail' => YouTube::thumbnail($youtubeId),
            'watchUrl' => YouTube::watchUrl($youtubeId),
            'date' => $this->date?->toIso8601String(),
        ];
    }
}
