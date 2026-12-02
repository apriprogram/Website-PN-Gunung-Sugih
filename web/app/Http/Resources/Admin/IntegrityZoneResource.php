<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\IntegrityZone;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/** @mixin IntegrityZone */
class IntegrityZoneResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $text = trim((string) preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags((string) $this->deskripsi), ENT_QUOTES | ENT_HTML5, 'UTF-8')));

        return [
            'id' => $this->id,
            'name' => $this->nama_kategori,
            'description' => $this->deskripsi,
            'excerpt' => Str::limit($text, 160),
            'slug' => $this->slug(),
        ];
    }
}
