<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Facades\Hash;

/**
 * Kompatibilitas password lama.
 *
 * CMS lama menyimpan `sha1(password)` (saat membuat user spasi dihapus dulu). Password seperti itu
 * hanya diterima sekali untuk login, lalu langsung diganti ke hash modern (bcrypt) oleh pemanggil.
 */
final class LegacyPassword
{
    public static function isLegacyHash(string $hash): bool
    {
        return preg_match('/^[a-f0-9]{40}$/i', $hash) === 1;
    }

    public static function matches(string $plain, string $hash): bool
    {
        if (self::isLegacyHash($hash)) {
            $hash = strtolower($hash);

            return hash_equals($hash, sha1($plain))
                || hash_equals($hash, sha1(str_replace(' ', '', $plain)));
        }

        return Hash::check($plain, $hash);
    }

    public static function needsUpgrade(string $hash): bool
    {
        return self::isLegacyHash($hash) || Hash::needsRehash($hash);
    }
}
