<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\System;

use App\Enums\FaqCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Validasi tambah/ubah FAQ. Jawaban berupa HTML dari RichTextEditor. */
class FaqRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $answer = (string) $this->input('jawaban', '');

        // Editor kosong menghasilkan "<p><br></p>"; anggap kosong bila tidak ada teks/gambar/embed.
        $this->merge([
            'pertanyaan' => trim((string) $this->input('pertanyaan', '')),
            'jawaban' => trim(strip_tags($answer, '<img><iframe>')) === '' ? '' : $answer,
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'pertanyaan' => ['required', 'string', 'max:255'],
            'kategori' => ['required', Rule::enum(FaqCategory::class)],
            'jawaban' => ['required', 'string', 'max:60000'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'pertanyaan' => 'pertanyaan',
            'kategori' => 'kategori',
            'jawaban' => 'jawaban',
        ];
    }
}
