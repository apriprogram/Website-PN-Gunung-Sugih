<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Enums\RoleModelType;
use App\Models\EmployeeCategory;
use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validasi tambah/ubah pegawai. Nama field = nama kolom tabel `pegawai`; foto dikirim sebagai `photo`.
 * Tabel ber-charset latin1: teks biasa divalidasi LegacyCharset, HTML (deskripsi, visi misi) di-encode di service.
 */
class EmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $latin1 = new LegacyCharset(LegacyText::LATIN1);

        return [
            'nama' => ['required', 'string', 'max:255', $latin1],
            'nip' => ['nullable', 'string', 'max:50', $latin1],
            'gol' => ['nullable', 'string', 'max:50', $latin1],
            'jabatan' => ['nullable', 'string', 'max:255', $latin1],
            'kategori_pegawai' => ['nullable', 'integer', Rule::exists(EmployeeCategory::class, 'id')],
            'rolemodel' => ['required', Rule::enum(RoleModelType::class)],
            // Kolom `sort` bertipe tinyint (maks. 127). Kosong = taruh di urutan terakhir kategori.
            'sort' => ['nullable', 'integer', 'min:0', 'max:127'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'deskripsi' => ['nullable', 'string', 'max:60000'],
            'visimisi' => ['nullable', 'string', 'max:60000'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'nama' => 'nama',
            'nip' => 'NIP',
            'gol' => 'golongan',
            'jabatan' => 'jabatan',
            'kategori_pegawai' => 'kategori',
            'rolemodel' => 'role model',
            'sort' => 'urutan',
            'photo' => 'foto',
            'deskripsi' => 'deskripsi',
            'visimisi' => 'visi misi',
        ];
    }
}
