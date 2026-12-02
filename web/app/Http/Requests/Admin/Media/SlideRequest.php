<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Http\Requests\Admin\Media\Concerns\ValidatesLink;
use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;

/** Validasi tambah/ubah slide beranda (`slideshow`, charset utf8mb3). Gambar wajib saat tambah. */
class SlideRequest extends FormRequest
{
    use ValidatesLink;

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('button')) {
            $this->merge(['button' => $this->normalizeLink($this->input('button'))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $creating = $this->route('slide') === null;
        $utf8mb3 = new LegacyCharset(LegacyText::UTF8MB3);

        return [
            'judul' => ['required', 'string', 'max:255', $utf8mb3],
            'desc' => ['nullable', 'string', 'max:5000', $utf8mb3],
            'button' => ['nullable', 'string', 'max:255', $utf8mb3, ...$this->linkRules()],
            // Kosong = taruh di urutan terakhir.
            'sort' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'image' => [$creating ? 'required' : 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'judul' => 'judul',
            'desc' => 'deskripsi',
            'button' => 'tautan tombol',
            'sort' => 'urutan',
            'image' => 'gambar',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'button.regex' => $this->linkMessage(),
        ];
    }
}
