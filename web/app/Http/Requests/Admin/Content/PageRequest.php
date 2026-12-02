<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Content;

use App\Http\Requests\Admin\Content\Concerns\ValidatesContent;
use Illuminate\Foundation\Http\FormRequest;

/** Validasi tambah/ubah halaman statis (`tb_pages`). Lampiran dokumen diunggah terpisah (PageFileRequest). */
class PageRequest extends FormRequest
{
    use ValidatesContent;

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'deskripsi' => $this->legacyHtml($this->input('deskripsi')),
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:100', $this->legacyCharset()],
            'status' => ['required', 'boolean'],
            'deskripsi_seo' => ['nullable', 'string', 'max:255', $this->legacyCharset()],
            'deskripsi' => ['required', 'string'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'judul' => 'judul',
            'status' => 'status',
            'deskripsi_seo' => 'ringkasan SEO',
            'deskripsi' => 'isi halaman',
        ];
    }
}
