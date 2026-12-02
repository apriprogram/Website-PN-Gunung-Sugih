<?php

declare(strict_types=1);

namespace App\Support;

use App\Http\Resources\Site\PostCardResource;
use App\Models\Page;
use App\Models\Post;
use Illuminate\Support\Str;

/**
 * Data SEO website publik (prop Inertia `seo`). Dirender di server oleh app.blade.php (agar terbaca crawler dan
 * pratinjau tautan WhatsApp/Facebook yang tidak menjalankan JavaScript) dan diperbarui di browser oleh SiteLayout.
 *
 * Bentuk: title, description, url (canonical absolut), image (absolut), type, publishedTime, modifiedTime, jsonLd.
 */
final class Seo
{
    public const SITE_SUFFIX = ' | PN Gunung Sugih';

    public const DEFAULT_DESCRIPTION = 'Website resmi Pengadilan Negeri Gunung Sugih Kelas IB: informasi perkara, layanan publik, berita, pengumuman, dan layanan elektronik Mahkamah Agung.';

    public const DEFAULT_IMAGE = '/assets/images/gedung-pn-gunung-sugih.jpg';

    private const DESCRIPTION_LENGTH = 160;

    /** SEO bawaan halaman lain: URL saat ini tanpa query (kecuali `page`), deskripsi & gambar umum. */
    public static function defaults(?string $title = null, ?string $description = null): array
    {
        $page = request()->query('page');
        $url = request()->url().(is_string($page) && ctype_digit($page) && $page !== '1' ? '?page='.$page : '');

        return self::make($title, $description, $url, null, 'website');
    }

    public static function forPost(Post $post): array
    {
        $isNews = $post->isNews();
        $url = url(PostCardResource::urlFor($post));
        $description = ContentHtml::excerpt($post->deskripsi_seo ?: $post->deskripsi, self::DESCRIPTION_LENGTH);
        $image = self::postImage($post);

        $seo = self::make($post->title, $description, $url, $image, 'article');
        $seo['publishedTime'] = $post->date_post?->toIso8601String();
        $seo['modifiedTime'] = ($post->last_update ?? $post->date_post)?->toIso8601String();
        $seo['section'] = $isNews ? 'Berita' : 'Pengumuman';
        $seo['jsonLd'] = [
            '@context' => 'https://schema.org',
            '@type' => $isNews ? 'NewsArticle' : 'Article',
            'headline' => Str::limit((string) $post->title, 110, ''),
            'description' => $description,
            'image' => [$seo['image']],
            'datePublished' => $seo['publishedTime'],
            'dateModified' => $seo['modifiedTime'],
            'mainEntityOfPage' => ['@type' => 'WebPage', '@id' => $url],
            'author' => self::organization(),
            'publisher' => self::organization(withLogo: true),
        ];

        return $seo;
    }

    public static function forPage(Page $page): array
    {
        $description = ContentHtml::excerpt($page->deskripsi_seo ?: $page->deskripsi, self::DESCRIPTION_LENGTH);
        $image = $page->imageUrl() ?? ContentHtml::firstImage($page->deskripsi);

        $seo = self::make($page->judul, $description, $page->url(), $image, 'article');
        $seo['modifiedTime'] = ($page->last_update ?? $page->date_post)?->toIso8601String();
        $seo['jsonLd'] = [
            '@context' => 'https://schema.org',
            '@type' => 'WebPage',
            'name' => (string) $page->judul,
            'description' => $description,
            'url' => $seo['url'],
            'image' => $seo['image'],
            'dateModified' => $seo['modifiedTime'],
            'publisher' => self::organization(withLogo: true),
        ];

        return $seo;
    }

    /** JSON-LD aman disisipkan di <script> (tanpa `</script>` yang bisa menutup tag lebih awal). */
    public static function jsonLdScript(?array $data): ?string
    {
        if ($data === null) {
            return null;
        }

        return json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?: null;
    }

    /** @return array<string, mixed> */
    private static function make(?string $title, ?string $description, string $url, ?string $image, string $type): array
    {
        $title = trim((string) $title);
        $description = trim((string) $description);

        return [
            'title' => $title !== '' ? $title.self::SITE_SUFFIX : (string) config('pngs.name'),
            'description' => $description !== '' ? $description : self::DEFAULT_DESCRIPTION,
            'url' => $url,
            'image' => self::absolute($image ?: self::DEFAULT_IMAGE),
            'type' => $type,
            'siteName' => (string) config('pngs.name'),
            'publishedTime' => null,
            'modifiedTime' => null,
            'section' => null,
            'jsonLd' => null,
        ];
    }

    /** Gambar utama berita; bila kosong, gambar pertama di isi; lampiran non-gambar (PDF) diabaikan. */
    private static function postImage(Post $post): ?string
    {
        $file = strtolower((string) $post->image);
        if (preg_match('/\.(jpe?g|png|webp|gif)$/', $file) === 1) {
            $url = $post->imageUrl();
            if ($url !== null) {
                return $url;
            }
        }

        return ContentHtml::firstImage($post->deskripsi);
    }

    private static function absolute(string $url): string
    {
        return preg_match('#^https?://#i', $url) === 1 ? $url : url($url);
    }

    /** @return array<string, mixed> */
    private static function organization(bool $withLogo = false): array
    {
        $org = ['@type' => 'GovernmentOrganization', 'name' => (string) config('pngs.name'), 'url' => url('/')];
        if ($withLogo) {
            $org['logo'] = ['@type' => 'ImageObject', 'url' => url('/favicon.png')];
        }

        return $org;
    }
}
