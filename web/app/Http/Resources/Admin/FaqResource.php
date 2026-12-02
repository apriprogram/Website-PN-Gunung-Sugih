<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Enums\FaqCategory;
use App\Models\Faq;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Faq */
class FaqResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'question' => $this->pertanyaan,
            'answer' => $this->jawaban,
            'category' => $this->kategori,
            'categoryLabel' => FaqCategory::labelFor($this->kategori),
            // Relasi `creator` diisi manual oleh controller (model Faq tidak punya relasi user).
            'creator' => $this->whenLoaded('creator', fn (): ?string => $this->creator instanceof User ? $this->creator->displayName() : null),
            'createdAt' => $this->created_at?->toIso8601String(),
            'updatedAt' => ($this->updated_at ?? $this->created_at)?->toIso8601String(),
        ];
    }
}
