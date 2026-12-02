<?php

declare(strict_types=1);

namespace App\Http\Resources\Site;

use App\Models\Employee;
use App\Support\ContentHtml;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Profil pegawai untuk kartu publik (tanpa NIP).
 *
 * @mixin Employee
 */
class EmployeeResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_pegawai,
            'name' => $this->nama,
            'position' => $this->jabatan ?: null,
            'rank' => $this->gol ?: null,
            'categoryId' => $this->kategori_pegawai,
            'category' => $this->relationLoaded('category') ? $this->category?->title : null,
            'photo' => $this->photoUrl(),
            // Deskripsi & visi-misi berupa HTML dari editor.
            'description' => trim(strip_tags((string) $this->deskripsi)) !== '' ? ContentHtml::normalize($this->deskripsi) : null,
            'vision' => trim(strip_tags((string) $this->visimisi)) !== '' ? ContentHtml::normalize($this->visimisi) : null,
        ];
    }
}
