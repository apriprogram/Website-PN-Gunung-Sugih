<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\System;

use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;

/** Validasi layanan kontak. Nomor telepon disimpan tanpa spasi/pemisah, hanya angka dan awalan "+". */
class ContactServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim((string) $this->input('name', '')),
            'desc' => trim((string) $this->input('desc', '')),
            'phone' => preg_replace('/[\s\-.()]+/', '', (string) $this->input('phone', '')),
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            // Tabel call_service ber-charset utf8mb3 (tanpa emoji).
            'name' => ['required', 'string', 'max:255', new LegacyCharset(LegacyText::UTF8MB3)],
            'desc' => ['nullable', 'string', 'max:255', new LegacyCharset(LegacyText::UTF8MB3)],
            'phone' => ['required', 'string', 'regex:/^\+?[0-9]{6,20}$/'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'name' => 'nama layanan',
            'desc' => 'deskripsi',
            'phone' => 'nomor telepon',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'phone.regex' => 'Nomor telepon hanya boleh berisi angka (6–20 digit) dan boleh diawali tanda +.',
        ];
    }
}
