<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Enums\RoleModelType;
use App\Models\Employee;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Employee */
class EmployeeResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $roleModel = (int) ($this->rolemodel ?? 0);

        return [
            'id' => $this->id_pegawai,
            'name' => (string) $this->nama,
            'nip' => $this->nip,
            'grade' => $this->gol,
            'position' => $this->jabatan,
            'categoryId' => $this->kategori_pegawai,
            'category' => $this->whenLoaded('category', fn (): ?array => $this->category === null ? null : [
                'id' => $this->category->id,
                'title' => $this->category->title,
            ]),
            'roleModel' => $roleModel,
            'roleModelLabel' => RoleModelType::labelFor($roleModel),
            'sort' => $this->sort,
            'photo' => $this->img,
            'photoUrl' => $this->photoUrl(),
            'description' => $this->deskripsi,
            'visionMission' => $this->visimisi,
        ];
    }
}
