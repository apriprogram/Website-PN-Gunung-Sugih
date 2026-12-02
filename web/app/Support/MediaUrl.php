<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Membentuk URL publik file di server media. Database hanya menyimpan nama file (tanpa path).
 */
final class MediaUrl
{
    public static function for(?string $file, string $folder): ?string
    {
        $file = trim((string) $file);
        if ($file === '' || $file === '-') {
            return null;
        }

        if (preg_match('#^https?://#i', $file) === 1) {
            return ContentHtml::rewriteUrl($file);
        }

        return self::base().'/'.trim($folder, '/').'/'.rawurlencode(basename($file));
    }

    /** URL folder uploads, mis. http://localhost:8082/uploads. */
    public static function base(): string
    {
        return rtrim((string) config('pngs.media_url'), '/');
    }

    /** Origin server media (tanpa /uploads), mis. http://localhost:8082. */
    public static function origin(): string
    {
        $parts = parse_url(self::base());
        $origin = ($parts['scheme'] ?? 'http').'://'.($parts['host'] ?? 'localhost');

        return isset($parts['port']) ? $origin.':'.$parts['port'] : $origin;
    }
}
