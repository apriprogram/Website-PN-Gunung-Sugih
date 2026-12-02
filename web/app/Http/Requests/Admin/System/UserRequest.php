<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\System;

use App\Models\User;
use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Validator;

/**
 * Validasi tambah/ubah pengguna admin. Password wajib saat tambah, opsional saat ubah.
 * Pengguna tidak boleh menonaktifkan akunnya sendiri.
 */
class UserRequest extends FormRequest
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
        $user = $this->editedUser();

        return [
            // tb_users ber-charset latin1: tolak karakter di luar jangkauannya SEBELUM query unique (bail),
            // karena perbandingan dengan kolom latin1 membuat MySQL gagal (HTTP 500).
            'username' => ['bail', 'required', 'string', new LegacyCharset(LegacyText::LATIN1), 'min:3', 'max:100', 'alpha_dash:ascii', Rule::unique(User::class, 'username')->ignore($user)],
            'email' => ['bail', 'required', 'string', new LegacyCharset(LegacyText::LATIN1), 'email', 'max:100', Rule::unique(User::class, 'email')->ignore($user)],
            'full_name' => ['bail', 'required', 'string', 'max:100', new LegacyCharset(LegacyText::LATIN1)],
            'status' => ['required', 'boolean'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'password' => [$user === null ? 'required' : 'nullable', 'string', 'confirmed', Password::min(8)],
        ];
    }

    /** Status akun sendiri tidak boleh diubah sama sekali (menonaktifkan diri, atau mengaktifkan diri yang dinonaktifkan). */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $user = $this->editedUser();
                if ($user === null || ! $user->is($this->user()) || $validator->errors()->has('status')) {
                    return;
                }

                if (($this->boolean('status') ? 1 : 0) !== (int) $user->status) {
                    $validator->errors()->add('status', $user->isActive()
                        ? 'Anda tidak dapat menonaktifkan akun sendiri.'
                        : 'Anda tidak dapat mengubah status akun sendiri.');
                }
            },
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'username' => 'username',
            'email' => 'email',
            'full_name' => 'nama lengkap',
            'status' => 'status',
            'foto' => 'foto',
            'password' => 'password',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'username.alpha_dash' => 'Username hanya boleh berisi huruf, angka, tanda hubung (-), dan garis bawah (_).',
        ];
    }

    private function editedUser(): ?User
    {
        $user = $this->route('user');

        return $user instanceof User ? $user : null;
    }
}
