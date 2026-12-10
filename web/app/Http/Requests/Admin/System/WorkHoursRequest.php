<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\System;

use Illuminate\Foundation\Http\FormRequest;

/** Validasi jam pelayanan: 1–7 baris, tiap baris nama hari + jam mulai/selesai (HH:MM). */
class WorkHoursRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'rows' => ['required', 'array', 'min:1', 'max:7'],
            'rows.*.day' => ['required', 'string', 'max:40'],
            'rows.*.start' => ['required', 'date_format:H:i'],
            'rows.*.end' => ['required', 'date_format:H:i', 'after:rows.*.start'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'rows' => 'jam pelayanan',
            'rows.*.day' => 'hari',
            'rows.*.start' => 'jam mulai',
            'rows.*.end' => 'jam selesai',
        ];
    }
}
