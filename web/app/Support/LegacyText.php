<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Tabel legacy memakai charset terbatas, sedangkan koneksi aplikasi utf8mb4:
 * - latin1 (MySQL latin1 = Windows-1252): tb_post, tb_pages, tb_files, pegawai, kategori_pegawai, tb_media, tb_users, visitors
 * - utf8 (utf8mb3, maks. 3 byte / tanpa emoji): call_service, group, menu_navigasi, slideshow, sosial_media, video, zona_integritas
 * - utf8mb4 (penuh): faq, activity_records, login_record
 *
 * Karakter di luar jangkauan kolom membuat MySQL strict mode gagal (error 1366/1267 → HTTP 500).
 * - Pencarian: pakai forSearch() sebelum LIKE.
 * - Teks biasa: validasi dengan rule App\Rules\LegacyCharset agar pengguna mendapat pesan jelas.
 * - HTML (isi editor): pakai encodeForColumn() — karakter di luar jangkauan diubah jadi entitas HTML (&#x1F600;),
 *   sehingga tetap tampil benar di browser tanpa mengubah skema.
 */
final class LegacyText
{
    public const LATIN1 = 'latin1';

    public const UTF8MB3 = 'utf8mb3';

    public const UTF8MB4 = 'utf8mb4';

    /** Buang karakter yang tidak bisa dibandingkan dengan kolom ber-charset $charset. */
    public static function forSearch(?string $term, string $charset): string
    {
        $term = trim((string) $term);
        if ($term === '' || $charset === self::UTF8MB4) {
            return $term;
        }

        $kept = '';
        foreach (self::chars($term) as $char) {
            if (self::fits($char, $charset)) {
                $kept .= $char;
            }
        }

        return trim((string) preg_replace('/\s+/u', ' ', $kept));
    }

    /** Apakah seluruh teks bisa disimpan di kolom ber-charset $charset. */
    public static function fitsCharset(string $value, string $charset): bool
    {
        if ($charset === self::UTF8MB4) {
            return true;
        }

        foreach (self::chars($value) as $char) {
            if (! self::fits($char, $charset)) {
                return false;
            }
        }

        return true;
    }

    /** Untuk kolom HTML: ubah karakter yang tidak muat menjadi entitas numerik HTML. */
    public static function encodeForColumn(?string $html, string $charset): string
    {
        $html = (string) $html;
        if ($html === '' || $charset === self::UTF8MB4) {
            return $html;
        }

        $out = '';
        foreach (self::chars($html) as $char) {
            $out .= self::fits($char, $charset) ? $char : '&#x'.strtoupper(dechex(mb_ord($char, 'UTF-8'))).';';
        }

        return $out;
    }

    /** Untuk teks biasa (judul, nama file): ganti karakter yang tidak muat dengan padanan ASCII, atau buang. */
    public static function transliterate(?string $value, string $charset): string
    {
        $value = (string) $value;
        if ($charset === self::UTF8MB4 || self::fitsCharset($value, $charset)) {
            return $value;
        }

        $out = '';
        foreach (self::chars($value) as $char) {
            if (self::fits($char, $charset)) {
                $out .= $char;

                continue;
            }
            $ascii = (string) \Illuminate\Support\Str::ascii($char);
            $out .= self::fits($ascii, $charset) ? $ascii : '';
        }

        return $out;
    }

    /** @return list<string> */
    private static function chars(string $value): array
    {
        return mb_str_split($value, 1, 'UTF-8') ?: [];
    }

    private static function fits(string $char, string $charset): bool
    {
        if ($charset === self::UTF8MB3) {
            return strlen($char) <= 3;
        }

        // latin1 MySQL = Windows-1252. Karakter yang tidak terwakili berubah jadi "?" saat dikonversi,
        // sehingga tidak lolos uji bolak-balik.
        $converted = (string) mb_convert_encoding($char, 'Windows-1252', 'UTF-8');

        return mb_convert_encoding($converted, 'UTF-8', 'Windows-1252') === $char;
    }
}
