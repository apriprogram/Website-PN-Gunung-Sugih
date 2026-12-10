<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\System;

use App\Rules\LegacyCharset;
use App\Support\LegacyText;
use Illuminate\Foundation\Http\FormRequest;

/** Validasi tautan media sosial. Kosong (atau "#" peninggalan data lama) disimpan sebagai NULL. */
class SocialMediaRequest extends FormRequest
{
    public const NETWORKS = ['facebook', 'instagram', 'youtube', 'twitter'];

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $values = [];
        foreach (self::NETWORKS as $network) {
            $url = trim((string) $this->input($network, ''));
            $values[$network] = $url === '' || $url === '#' ? null : $url;
        }

        $values['address'] = trim((string) preg_replace('/s+/u', ' ', (string) $this->input('address', ''))) ?: null;
        $values['email'] = trim((string) $this->input('email', '')) ?: null;
        $this->merge($values);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        // Tabel sosial_media ber-charset utf8mb3.
        return array_fill_keys(self::NETWORKS, ['bail', 'nullable', 'string', 'max:255', new LegacyCharset(LegacyText::UTF8MB3), 'url:http,https'])
            + ['email' => ['bail', 'nullable', 'string', 'max:100', 'email'], 'address' => ['bail', 'nullable', 'string', 'max:255']];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'facebook' => 'tautan Facebook',
            'instagram' => 'tautan Instagram',
            'youtube' => 'tautan YouTube',
            'twitter' => 'tautan X (Twitter)',
            'email' => 'email',
            'address' => 'alamat',
        ];
    }
}
