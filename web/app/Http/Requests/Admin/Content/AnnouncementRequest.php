<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Content;

use App\Enums\PostCategory;
use App\Http\Requests\Admin\Content\Concerns\ValidatesContent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Validasi tambah/ubah pengumuman (`tb_post` kategori 4–11). Lampiran opsional disimpan di kolom `image`. */
class AnnouncementRequest extends FormRequest
{
    use ValidatesContent {
        messages as baseMessages;
    }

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
        $categories = array_map(static fn (PostCategory $case): int => $case->value, PostCategory::announcementCases());

        return [
            'title' => ['required', 'string', 'max:200', $this->legacyCharset()],
            'kategori' => ['required', 'integer', Rule::in($categories)],
            'date_post' => $this->publishDateRules(),
            'status' => ['required', 'boolean'],
            'attachment' => ['nullable', 'file', 'mimes:pdf,zip,rar,jpg,jpeg,png,webp', 'extensions:pdf,zip,rar,jpg,jpeg,png,webp', 'max:10240'],
            'deskripsi_seo' => ['nullable', 'string', 'max:200', $this->legacyCharset()],
            'deskripsi' => ['required', 'string'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'title' => 'judul',
            'kategori' => 'kategori',
            'date_post' => 'tanggal tayang',
            'status' => 'status',
            'attachment' => 'lampiran',
            'deskripsi_seo' => 'ringkasan SEO',
            'deskripsi' => 'isi',
        ];
    }

    /** @return array<string, string|array<string, string>> */
    public function messages(): array
    {
        return [
            ...$this->baseMessages(),
            'attachment.max' => 'Lampiran maksimal 10 MB.',
        ];
    }
}
