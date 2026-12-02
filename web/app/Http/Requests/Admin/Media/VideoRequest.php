<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Enums\VideoStatus;
use App\Support\YouTube;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Validasi tambah/ubah video. `source` boleh URL YouTube atau ID; disimpan sebagai ID. */
class VideoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'source' => YouTube::idFrom((string) $this->input('source')),
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'source' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{6,20}$/'],
            'content' => ['nullable', 'string', 'max:5000'],
            'status' => ['required', Rule::enum(VideoStatus::class)],
            'date' => ['nullable', 'date'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'title' => 'judul',
            'source' => 'tautan/ID YouTube',
            'content' => 'deskripsi',
            'date' => 'tanggal',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'source.regex' => 'Tautan atau ID YouTube tidak valid.',
        ];
    }
}
