<?php

declare(strict_types=1);

namespace App\Http\Resources\Site;

use App\Enums\FaqCategory;
use App\Models\Faq;
use App\Support\ContentHtml;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Tanya jawab.
 *
 * @mixin Faq
 */
class FaqResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'question' => $this->pertanyaan,
            'answer' => ContentHtml::normalize($this->jawaban),
            'category' => $this->kategori,
            'categoryLabel' => FaqCategory::labelFor($this->kategori) ?? 'Umum',
        ];
    }
}
