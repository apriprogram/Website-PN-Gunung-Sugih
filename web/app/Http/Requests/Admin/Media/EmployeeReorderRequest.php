<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Models\Employee;
use App\Models\EmployeeCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/** Urutan baru pegawai dalam satu kategori: `ids` berurutan dari atas ke bawah. */
class EmployeeReorderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', Rule::exists(EmployeeCategory::class, 'id')],
            'ids' => ['required', 'array', 'min:1', 'max:127'],
            'ids.*' => ['required', 'integer', 'distinct'],
        ];
    }

    /** Semua pegawai yang dikirim harus berada di kategori yang sama. @return list<callable> */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $ids = $this->ids();
                $matching = Employee::query()
                    ->where('kategori_pegawai', $this->categoryId())
                    ->whereIn('id_pegawai', $ids)
                    ->count();

                if ($matching !== count($ids)) {
                    $validator->errors()->add('ids', 'Sebagian pegawai tidak termasuk kategori yang dipilih. Muat ulang halaman lalu coba lagi.');
                }
            },
        ];
    }

    public function categoryId(): int
    {
        return (int) $this->input('category_id');
    }

    /** @return list<int> */
    public function ids(): array
    {
        return array_values(array_map(intval(...), (array) $this->input('ids', [])));
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'category_id' => 'kategori',
            'ids' => 'daftar pegawai',
            'ids.*' => 'pegawai',
        ];
    }
}
