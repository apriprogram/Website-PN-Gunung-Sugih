<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Enums\AlbumEffect;
use App\Enums\AlbumPosition;
use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Validasi tambah/ubah album galeri (tabel `group`). */
class AlbumRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            // Tabel `group` ber-charset utf8mb3 (tanpa emoji).
            'nama' => ['required', 'string', 'max:255', new LegacyCharset(LegacyText::UTF8MB3)],
            'status' => ['required', 'boolean'],
            'position' => ['required', Rule::enum(AlbumPosition::class)],
            'effect' => ['required', Rule::enum(AlbumEffect::class)],
            // Kolom `sort` bertipe tinyint (maks. 127).
            'sort' => ['nullable', 'integer', 'min:0', 'max:127'],
        ];
    }

    /**
     * Nilai siap simpan ke tabel `group` (status 1/0, urutan kosong = 0).
     *
     * @return array{nama: string, status: int, position: string, effect: string, sort: int}
     */
    public function albumAttributes(): array
    {
        return [
            'nama' => trim((string) $this->validated('nama')),
            'status' => $this->boolean('status') ? 1 : 0,
            'position' => (string) $this->validated('position'),
            'effect' => (string) $this->validated('effect'),
            'sort' => (int) ($this->validated('sort') ?? 0),
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'nama' => 'nama album',
            'status' => 'status',
            'position' => 'posisi',
            'effect' => 'efek tampilan',
            'sort' => 'urutan',
        ];
    }
}
