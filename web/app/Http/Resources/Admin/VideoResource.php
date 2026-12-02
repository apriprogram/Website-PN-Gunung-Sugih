<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Enums\VideoStatus;
use App\Models\Video;
use App\Support\YouTube;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Video */
class VideoResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $youtubeId = $this->youtubeId();

        return [
            'id' => $this->id,
            'title' => $this->title,
            'content' => $this->content,
            'source' => $this->source,
            'youtubeId' => $youtubeId,
            'thumbnail' => $youtubeId !== '' ? YouTube::thumbnail($youtubeId) : null,
            'watchUrl' => $youtubeId !== '' ? YouTube::watchUrl($youtubeId) : null,
            'status' => $this->status,
            'statusLabel' => VideoStatus::labelFor($this->status),
            'hits' => $this->hit,
            'date' => $this->date?->toIso8601String(),
        ];
    }
}
