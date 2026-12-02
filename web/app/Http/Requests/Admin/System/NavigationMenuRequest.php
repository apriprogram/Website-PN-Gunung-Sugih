<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\System;

use App\Models\NavigationMenu;
use App\Models\Page;
use App\Rules\LegacyCharset;
use App\Services\NavigationMenuService;
use App\Support\LegacyText;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Validasi menu navigasi. Jenis tautan: halaman (`menu_data`), tautan eksternal
 * (`menu_external_link`, boleh diawali `{url}` = domain sendiri), atau otomatis (tanpa tautan).
 */
class NavigationMenuRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'menu_name' => trim((string) $this->input('menu_name', '')),
            'parent_id' => (int) $this->input('parent_id', 0),
            'menu_external_link' => trim((string) $this->input('menu_external_link', '')),
            'new_tab' => $this->boolean('new_tab'),
            'menu_status' => $this->boolean('menu_status'),
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            // Tabel menu_navigasi ber-charset utf8mb3 (tanpa emoji).
            'menu_name' => ['required', 'string', 'max:255', new LegacyCharset(LegacyText::UTF8MB3)],
            'parent_id' => ['required', 'integer', 'min:0'],
            'link_type' => ['required', Rule::in(array_keys(NavigationMenuService::LINK_TYPES))],
            'menu_data' => [
                'exclude_unless:link_type,'.NavigationMenuService::LINK_PAGE,
                'required',
                'integer',
                Rule::exists(Page::class, 'id_pages'),
            ],
            'menu_external_link' => [
                'exclude_unless:link_type,'.NavigationMenuService::LINK_EXTERNAL,
                'required',
                'string',
                'max:255',
                new LegacyCharset(LegacyText::UTF8MB3),
                static function (string $attribute, mixed $value, Closure $fail): void {
                    if (! self::isAcceptableLink((string) $value)) {
                        $fail('Tautan harus berupa URL lengkap (https://…) atau jalur di website ini yang diawali satu "/" (boleh didahului {url}).');
                    }
                },
            ],
            'new_tab' => ['boolean'],
            'menu_status' => ['boolean'],
        ];
    }

    /**
     * Induk harus ada, dan bukan menu itu sendiri atau turunannya (mencegah pohon berputar).
     * Pengecualian: menu yatim dari data lama (induknya sudah terhapus) tetap boleh disimpan selama
     * induknya tidak diubah.
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $parentId = (int) $this->input('parent_id');
                if ($parentId === 0 || $validator->errors()->has('parent_id')) {
                    return;
                }

                $menu = $this->route('menu');
                $menu = $menu instanceof NavigationMenu ? $menu : null;

                if (! NavigationMenu::query()->whereKey($parentId)->exists()) {
                    if ($menu === null || $parentId !== (int) $menu->parent_id) {
                        $validator->errors()->add('parent_id', 'Menu induk tidak ditemukan.');
                    }

                    return;
                }

                if ($menu === null) {
                    return;
                }

                $service = app(NavigationMenuService::class);
                $blocked = [$menu->id, ...$service->descendantIds(NavigationMenu::query()->get(['id', 'parent_id']), $menu->id)];
                if (in_array($parentId, $blocked, true)) {
                    $validator->errors()->add('parent_id', 'Menu induk tidak boleh menu ini sendiri atau submenunya.');
                }
            },
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'menu_name' => 'nama menu',
            'parent_id' => 'menu induk',
            'link_type' => 'jenis tautan',
            'menu_data' => 'halaman',
            'menu_external_link' => 'tautan',
            'new_tab' => 'buka di tab baru',
            'menu_status' => 'status',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'menu_data.required' => 'Pilih halaman yang akan ditautkan.',
            'menu_external_link.required' => 'Isi tautan tujuan menu.',
        ];
    }

    /**
     * Diterima: URL http(s) lengkap, atau jalur lokal yang diawali tepat satu "/" (boleh didahului {url}).
     * Ditolak: skema lain (javascript:, data:, …), "//host" (protocol-relative), "/\host", {url} saja,
     * {url} di tengah, spasi, dan karakter kontrol.
     */
    private static function isAcceptableLink(string $value): bool
    {
        if ($value === '' || str_contains($value, chr(92)) || preg_match('/[[:cntrl:][:space:]]/u', $value) === 1) {
            return false;
        }

        $hasPlaceholder = str_starts_with($value, '{url}');
        $rest = $hasPlaceholder ? substr($value, strlen('{url}')) : $value;
        if (str_contains($rest, '{url}')) {
            return false;
        }

        if (preg_match('#^/(?!/)#', $rest) === 1) {
            return true;
        }

        return ! $hasPlaceholder
            && preg_match('#^https?://#i', $rest) === 1
            && filter_var($rest, FILTER_VALIDATE_URL) !== false;
    }
}
