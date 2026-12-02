<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\System;

use App\Models\User;
use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Validasi ubah profil akun sendiri (tanpa password; lihat ProfilePasswordRequest). */
class ProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'username' => trim((string) $this->input('username', '')),
            'email' => strtolower(trim((string) $this->input('email', ''))),
            'full_name' => trim((string) $this->input('full_name', '')),
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        /** @var User $user */
        $user = $this->user();

        return [
            // tb_users ber-charset latin1: lihat UserRequest (bail sebelum query unique).
            'full_name' => ['bail', 'required', 'string', 'max:100', new LegacyCharset(LegacyText::LATIN1)],
            'username' => ['bail', 'required', 'string', new LegacyCharset(LegacyText::LATIN1), 'min:3', 'max:100', 'alpha_dash:ascii', Rule::unique(User::class, 'username')->ignore($user)],
            'email' => ['bail', 'required', 'string', new LegacyCharset(LegacyText::LATIN1), 'email', 'max:100', Rule::unique(User::class, 'email')->ignore($user)],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'full_name' => 'nama lengkap',
            'username' => 'username',
            'email' => 'email',
            'foto' => 'foto',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'username.alpha_dash' => 'Username hanya boleh berisi huruf, angka, tanda hubung (-), dan garis bawah (_).',
        ];
    }
}
