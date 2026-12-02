<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;

/** Validasi inovasi satker: nama, deskripsi singkat, tautan (dibuka di tab baru), gambar opsional. */
class InnovationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $latin1 = new LegacyCharset(LegacyText::LATIN1);

        return [
            'title' => ['required', 'string', 'max:100', $latin1],
            'description' => ['nullable', 'string', 'max:160', $latin1],
            'link' => ['required', 'string', 'max:255', 'url:http,https', $latin1],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_image' => ['nullable', 'boolean'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return ['title' => 'nama inovasi', 'description' => 'deskripsi', 'link' => 'tautan', 'image' => 'gambar'];
    }

    /** @return array{title: string, description: ?string, link: string} */
    public function innovation(): array
    {
        return [
            'title' => trim((string) $this->validated('title')),
            'description' => trim((string) $this->validated('description')) ?: null,
            'link' => trim((string) $this->validated('link')),
        ];
    }
}
