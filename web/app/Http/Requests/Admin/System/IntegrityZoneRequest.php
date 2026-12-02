<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\System;

use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;

/** Validasi ubah area Zona Integritas (nama + deskripsi HTML). */
class IntegrityZoneRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $description = (string) $this->input('deskripsi', '');

        $this->merge([
            'nama_kategori' => trim((string) $this->input('nama_kategori', '')),
            // Editor kosong ("<p><br></p>") disimpan sebagai NULL. Tabel utf8mb3: emoji dsb. jadi entitas HTML.
            'deskripsi' => trim(strip_tags($description, '<img><iframe>')) === '' ? null : LegacyText::encodeForColumn($description, LegacyText::UTF8MB3),
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'nama_kategori' => ['required', 'string', 'max:255', new LegacyCharset(LegacyText::UTF8MB3)],
            'deskripsi' => ['nullable', 'string', 'max:60000'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'nama_kategori' => 'nama area',
            'deskripsi' => 'deskripsi',
        ];
    }
}
