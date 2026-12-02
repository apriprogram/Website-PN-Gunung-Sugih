<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Content;

use App\Enums\PostCategory;
use App\Http\Requests\Admin\Content\Concerns\ValidatesContent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Validasi tambah/ubah berita & artikel (`tb_post` kategori 1–2). Gambar utama opsional. */
class PostRequest extends FormRequest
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
        return [
            'title' => ['required', 'string', 'max:200', $this->legacyCharset()],
            'kategori' => ['required', 'integer', Rule::in(PostCategory::newsValues())],
            'date_post' => $this->publishDateRules(),
            'status' => ['required', 'boolean'],
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,gif', 'extensions:jpg,jpeg,png,webp,gif', 'max:4096'],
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
            'image' => 'gambar utama',
            'deskripsi_seo' => 'ringkasan SEO',
            'deskripsi' => 'isi',
        ];
    }

    /** @return array<string, string|array<string, string>> */
    public function messages(): array
    {
        return [
            ...$this->baseMessages(),
            'image.max' => 'Gambar utama maksimal 4 MB.',
        ];
    }
}
