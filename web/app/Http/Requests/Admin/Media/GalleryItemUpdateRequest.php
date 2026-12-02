<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Http\Requests\Admin\Media\Concerns\ValidatesLink;
use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;

/** Ubah keterangan satu foto galeri (`tb_media`, charset latin1). Panjang maksimum mengikuti kolom tabel lama. */
class GalleryItemUpdateRequest extends FormRequest
{
    use ValidatesLink;

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('link')) {
            $this->merge(['link' => $this->normalizeLink($this->input('link'))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $latin1 = new LegacyCharset(LegacyText::LATIN1);

        return [
            'title' => ['nullable', 'string', 'max:100', $latin1],
            'description' => ['nullable', 'string', 'max:160', $latin1],
            'link' => ['nullable', 'string', 'max:255', $latin1, ...$this->linkRules()],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'title' => 'judul',
            'description' => 'keterangan',
            'link' => 'tautan',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'link.regex' => $this->linkMessage(),
        ];
    }
}
