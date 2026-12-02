<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\ContactService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ContactService */
class ContactServiceResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $whatsapp = $this->whatsappNumber();

        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->desc,
            'phone' => $this->phone,
            'whatsappNumber' => $whatsapp,
            'whatsappUrl' => $whatsapp !== null ? 'https://wa.me/'.$whatsapp : null,
            'telUrl' => $this->phone !== null && $this->phone !== '' ? 'tel:'.$this->phone : null,
            'datePost' => $this->date_post?->toIso8601String(),
            'lastUpdate' => ($this->last_update ?? $this->date_post)?->toIso8601String(),
        ];
    }
}
