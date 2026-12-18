<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Menyesuaikan tautan di konten HTML lama agar tetap berfungsi di aplikasi baru:
 * - https://(www.)pn-gunungsugih.go.id/... → tautan internal (/...)
 * - https://media.pn-gunungsugih.go.id/... → server media yang dikonfigurasi
 * - src="images/..." (path relatif lama) → /images/...
 *
 * Sanitasi XSS dilakukan saat render di browser (DOMPurify pada komponen HtmlContent).
 */
final class ContentHtml
{
    public static function normalize(?string $html): string
    {
        // Konten yang hanya berisi spasi/baris kosong dianggap kosong agar pesan "sedang disiapkan" tampil.
        $html = trim((string) $html);
        if ($html === '') {
            return '';
        }

        $html = (string) preg_replace_callback(
            '/\b(src|href)\s*=\s*(["\'])(.*?)\2/i',
            static function (array $m): string {
                // Decode untuk diproses, lalu escape ulang agar &quot; dsb. tidak keluar dari atribut.
                $url = self::rewriteUrl(html_entity_decode($m[3], ENT_QUOTES | ENT_HTML5));

                return $m[1].'='.$m[2].htmlspecialchars($url, ENT_QUOTES | ENT_HTML5, 'UTF-8', false).$m[2];
            },
            $html,
        );

        return $html;
    }

    public static function rewriteUrl(string $url): string
    {
        $url = trim($url);
        if ($url === '' || str_starts_with($url, '#') || preg_match('#^(mailto:|tel:|data:|blob:|javascript:)#i', $url) === 1) {
            return $url;
        }

        if (preg_match('#^(?:https?:)?//([^/?\#]+)(.*)$#i', $url, $m) === 1) {
            $host = strtolower($m[1]);
            $rest = $m[2] === '' ? '/' : $m[2];

            if (in_array($host, (array) config('pngs.media_hosts'), true)) {
                return MediaUrl::origin().$rest;
            }

            if (in_array($host, (array) config('pngs.site_hosts'), true)) {
                return $rest;
            }

            // Alamat SIPP lama "www.sipp." tidak ada di DNS; arahkan ke host SIPP yang benar (https).
            if ($host === 'www.sipp.pn-gunungsugih.go.id') {
                return 'https://sipp.pn-gunungsugih.go.id'.$rest;
            }

            return $url;
        }

        // Path relatif lama dari website Joomla/Laravel sebelumnya.
        if (Str::startsWith($url, ['images/', 'public/images/', 'public/file/'])) {
            return Str::startsWith($url, 'images/') ? '/'.$url : MediaUrl::origin().'/'.$url;
        }

        return $url;
    }

    /** URL gambar pertama di isi HTML (untuk thumbnail tabel admin), alamat lama disesuaikan. */
    public static function firstImage(?string $html): ?string
    {
        if (preg_match('/<img\b[^>]*?\bsrc\s*=\s*(["\'])(.*?)\1/is', (string) $html, $m) !== 1) {
            return null;
        }

        $url = self::rewriteUrl(html_entity_decode($m[2], ENT_QUOTES | ENT_HTML5, 'UTF-8'));

        return $url === '' || str_starts_with($url, 'data:') ? null : $url;
    }

    /** Ringkasan teks polos dari HTML. */
    public static function excerpt(?string $html, int $length = 160): string
    {
        $text = html_entity_decode(strip_tags((string) $html), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim((string) preg_replace('/\s+/u', ' ', $text));

        return Str::limit($text, $length);
    }

    /**
     * Ringkasan SEO otomatis dari judul + isi (dipakai berita, pengumuman, halaman): "Judul. Kalimat awal isi…".
     * Admin tidak perlu mengisi manual; panjang dibatasi agar muat di kolom `deskripsi_seo`.
     */
    public static function seoSummary(?string $title, ?string $html, int $length = 160): ?string
    {
        $title = trim((string) preg_replace('/\s+/u', ' ', (string) $title));
        $body = self::excerpt($html, 1000);
        if ($title !== '' && $body !== '' && ! str_starts_with(mb_strtolower($body), mb_strtolower($title))) {
            $text = rtrim($title, ' .').'. '.$body;
        } else {
            $text = $body !== '' ? $body : $title;
        }
        $text = Str::limit($text, $length - 3);

        return $text === '' ? null : $text;
    }
}
