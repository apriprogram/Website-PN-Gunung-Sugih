<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Pengaturan kecil website yang tidak punya kolom di database lama (skema `pngs_webpn` tidak diubah).
 * Disimpan sebagai JSON di storage/app/site-settings.json (tidak tertimpa saat deploy).
 */
final class SiteSettings
{
    private static function path(): string
    {
        // Saat tes, pakai file sementara agar pengaturan asli tidak tertimpa.
        return app()->environment('testing')
            ? sys_get_temp_dir().DIRECTORY_SEPARATOR.'pngs-site-settings-test.json'
            : storage_path('app/site-settings.json');
    }

    /** @return array<string, mixed> */
    public static function all(): array
    {
        $file = self::path();
        if (! is_file($file)) {
            return [];
        }
        $data = json_decode((string) file_get_contents($file), true);

        return is_array($data) ? $data : [];
    }

    /** @param array<string, mixed> $values */
    public static function put(array $values): void
    {
        $data = array_replace(self::all(), $values);
        file_put_contents(self::path(), json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
    }

    /**
     * Jam pelayanan (Admin › Jam Pelayanan); belum diatur → bawaan config.
     *
     * @return list<array{day: string, time: string}>
     */
    public static function workHours(): array
    {
        $rows = self::all()['work_hours'] ?? null;
        if (! is_array($rows) || $rows === []) {
            return array_values((array) config('pngs.work_hours'));
        }

        return array_values(array_map(static fn (array $row): array => ['day' => (string) ($row['day'] ?? ''), 'time' => (string) ($row['time'] ?? '')], array_filter($rows, 'is_array')));
    }

    /** Alamat kantor (Admin › Media Sosial); kosong/belum diisi → alamat bawaan config. */
    public static function address(): string
    {
        $address = trim((string) (self::all()['address'] ?? ''));

        return $address !== '' ? $address : (string) config('pngs.contact.address');
    }

    /**
     * Email resmi yang tampil di website (diatur di Admin › Media Sosial).
     * Belum pernah disimpan → email bawaan config; disimpan kosong → null (disembunyikan).
     */
    public static function email(): ?string
    {
        $data = self::all();
        if (! array_key_exists('email', $data)) {
            return config('pngs.contact.email') ?: null;
        }
        $email = trim((string) $data['email']);

        return $email === '' ? null : $email;
    }
}
