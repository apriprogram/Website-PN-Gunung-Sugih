<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media;

use App\Models\Slide;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Urutan baru slide beranda: `ids` berurutan dari pertama sampai terakhir. */
class SlideReorderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'min:1', 'max:500'],
            'ids.*' => ['required', 'integer', 'distinct', Rule::exists(Slide::class, 'id')],
        ];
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
            'ids' => 'daftar slide',
            'ids.*' => 'slide',
        ];
    }
}
