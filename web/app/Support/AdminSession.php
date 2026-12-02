<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\User;
use Illuminate\Http\Request;

/**
 * Sidik jari hash password di sesi admin. Bila password diganti (oleh admin lain atau lewat reset),
 * sidik jari tidak cocok lagi dan sesi lama otomatis berakhir (lihat EnsureUserIsActive).
 *
 * Setelah pengguna mengganti password-nya SENDIRI, panggil AdminSession::remember($request, $user)
 * agar sesi yang sedang dipakai tetap berlaku.
 */
final class AdminSession
{
    private const KEY = 'admin_password_fingerprint';

    public static function remember(Request $request, User $user): void
    {
        $request->session()->put(self::KEY, self::fingerprint($user));
    }

    public static function isValid(Request $request, User $user): bool
    {
        $stored = $request->session()->get(self::KEY);
        if (! is_string($stored)) {
            // Sesi dari sebelum fitur ini ada: catat sekarang.
            self::remember($request, $user);

            return true;
        }

        return hash_equals($stored, self::fingerprint($user));
    }

    private static function fingerprint(User $user): string
    {
        return hash_hmac('sha256', (string) $user->getAuthPassword(), (string) config('app.key'));
    }
}
