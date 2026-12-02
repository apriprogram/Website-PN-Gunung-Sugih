<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Models\EmployeeCategory;
use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Validasi tambah/ubah kategori pegawai (`kategori_pegawai`, charset latin1). */
class EmployeeCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        /** @var EmployeeCategory|null $category */
        $category = $this->route('employee_category');

        return [
            // `bail`: cek charset sebelum `unique` agar query pembanding tidak gagal di kolom latin1.
            'title' => [
                'bail', 'required', 'string', 'max:255',
                new LegacyCharset(LegacyText::LATIN1),
                Rule::unique(EmployeeCategory::class, 'title')->ignore($category?->id),
            ],
            // Kolom `sort` bertipe tinyint (maks. 127). Kosong = taruh di urutan terakhir.
            'sort' => ['nullable', 'integer', 'min:0', 'max:127'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'title' => 'nama kategori',
            'sort' => 'urutan',
        ];
    }
}
