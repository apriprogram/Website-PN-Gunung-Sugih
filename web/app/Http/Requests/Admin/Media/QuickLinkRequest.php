<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;

/** Validasi kartu aplikasi layanan hero: nama, ikon Font Awesome, tautan (https://… atau #jangkar), urutan. */
class QuickLinkRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:60', $latin1],
            // Hanya kelas ikon Font Awesome (huruf kecil, angka, tanda hubung, spasi) agar aman ditaruh di atribut class.
            'icon' => ['required', 'string', 'max:80', 'regex:/^fa-(solid|regular|brands) fa-[a-z0-9-]+$/'],
            'link' => ['required', 'string', 'max:255', 'regex:/^(https?:\/\/\S+|#[A-Za-z0-9_-]+|\/\S*)$/', $latin1],
            'sort' => ['required', 'integer', 'min:0', 'max:999'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return ['title' => 'nama aplikasi', 'icon' => 'ikon', 'link' => 'tautan', 'sort' => 'urutan'];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'icon.regex' => 'Pilih ikon dari daftar, atau tulis kelas Font Awesome, mis. fa-solid fa-gavel.',
            'link.regex' => 'Tautan harus diawali https://, http://, / atau # (mis. #inovasi-satker).',
        ];
    }

    /** @return array{title: string, icon: string, link: string, sort: int} */
    public function quickLink(): array
    {
        return [
            'title' => trim((string) $this->validated('title')),
            'icon' => trim((string) $this->validated('icon')),
            'link' => trim((string) $this->validated('link')),
            'sort' => (int) $this->validated('sort'),
        ];
    }
}
