<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;

/** Unggah banyak foto sekaligus ke satu album (`images[]`). Maks. 20 file per permintaan (batas `max_file_uploads` PHP). */
class GalleryItemStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'images' => ['required', 'array', 'min:1', 'max:20'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:8192'],
        ];
    }

    /** @return list<UploadedFile> */
    public function images(): array
    {
        return array_values(array_filter((array) $this->file('images', []), static fn ($file): bool => $file instanceof UploadedFile));
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'images' => 'foto',
            'images.*' => 'foto',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'images.max' => 'Maksimal :max foto per unggahan.',
            'images.*.max' => 'Ukuran setiap foto maksimal 8 MB.',
            'images.*.mimes' => 'Foto harus berformat JPG, PNG, atau WEBP.',
            'images.*.image' => 'File yang dipilih harus berupa gambar.',
        ];
    }
}
