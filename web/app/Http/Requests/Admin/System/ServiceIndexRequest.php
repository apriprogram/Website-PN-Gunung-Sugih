<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\System;

use App\Support\ServiceIndex;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/** Validasi Indeks Pelayanan Publik: tautan survei + daftar nilai per triwulan (skala 1–4). */
class ServiceIndexRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $year = (int) date('Y') + 1;

        return [
            'survey_urls' => ['array'],
            'survey_urls.*' => ['nullable', 'url:http,https', 'max:500'],
            'entries' => ['array', 'max:200'],
            'entries.*.type' => ['required', Rule::in(array_keys(ServiceIndex::TYPES))],
            'entries.*.year' => ['required', 'integer', 'between:2015,'.$year],
            'entries.*.quarter' => ['required', 'integer', 'between:1,4'],
            'entries.*.score' => ['required', 'numeric', 'between:1,4'],
            'entries.*.respondents' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'entries.*.male' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'entries.*.female' => ['nullable', 'integer', 'min:0', 'max:1000000'],
            'entries.*.elements' => ['nullable', 'array', 'max:'.count(ServiceIndex::ELEMENTS)],
            'entries.*.elements.*' => ['nullable', 'numeric', 'between:1,4'],
            'entries.*.reportUrl' => ['nullable', 'url:http,https', 'max:500'],
            'entries.*.followUpUrl' => ['nullable', 'url:http,https', 'max:500'],
        ];
    }

    /** Satu jenis indeks hanya boleh punya satu nilai per triwulan. */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $seen = [];
                foreach ((array) $this->input('entries', []) as $index => $entry) {
                    $key = ($entry['type'] ?? '').'-'.($entry['year'] ?? '').'-'.($entry['quarter'] ?? '');
                    if (isset($seen[$key])) {
                        $validator->errors()->add("entries.{$index}.quarter", 'Triwulan ini sudah diisi untuk jenis indeks yang sama.');
                    }
                    $seen[$key] = true;
                }
            },
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'survey_urls.*' => 'tautan survei',
            'entries.*.type' => 'jenis indeks',
            'entries.*.year' => 'tahun',
            'entries.*.quarter' => 'triwulan',
            'entries.*.score' => 'nilai indeks',
            'entries.*.respondents' => 'jumlah responden',
            'entries.*.male' => 'responden laki-laki',
            'entries.*.female' => 'responden perempuan',
            'entries.*.elements.*' => 'nilai unsur',
            'entries.*.reportUrl' => 'tautan laporan',
            'entries.*.followUpUrl' => 'tautan tindak lanjut',
        ];
    }
}
