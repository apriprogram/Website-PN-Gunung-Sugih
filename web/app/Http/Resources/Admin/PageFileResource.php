<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\PageFile;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Lampiran dokumen halaman (`tb_files`). @mixin PageFile */
class PageFileResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_files,
            'name' => $this->nm_files,
            'url' => $this->url(),
            'extension' => strtolower(pathinfo((string) $this->nm_files, PATHINFO_EXTENSION)) ?: null,
            'uploadedAt' => $this->date_upload?->toIso8601String(),
        ];
    }
}
