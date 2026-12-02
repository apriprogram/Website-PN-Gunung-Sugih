<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Kolom `video.source` menyimpan ID YouTube (mis. `EDwfpXMFNjg`), kadang URL lengkap.
 */
final class YouTube
{
    public static function idFrom(?string $source): string
    {
        $raw = trim((string) $source);
        if ($raw === '') {
            return '';
        }

        if (preg_match('#^https?://#i', $raw) === 1) {
            $parts = parse_url($raw);
            parse_str($parts['query'] ?? '', $query);
            $id = is_string($query['v'] ?? null) ? $query['v'] : basename((string) ($parts['path'] ?? ''));
        } else {
            $id = explode('?', $raw, 2)[0];
        }

        return (string) preg_replace('/[^A-Za-z0-9_-]/', '', $id);
    }

    public static function thumbnail(string $id): string
    {
        return 'https://img.youtube.com/vi/'.rawurlencode($id).'/hqdefault.jpg';
    }

    public static function watchUrl(string $id): string
    {
        return 'https://www.youtube.com/watch?v='.rawurlencode($id);
    }
}
