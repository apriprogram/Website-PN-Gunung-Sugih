<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\NavigationMenu;
use Illuminate\Support\Str;

/**
 * Menentukan tautan menu navigasi dari data lama `menu_navigasi`.
 * Urutan: tautan eksternal (dengan placeholder {url}) → halaman (menu_data) → slug yang dikenal.
 */
final class MenuUrl
{
    /** Slug terakhir menu → rute baru. */
    private const SLUG_ROUTES = [
        'beranda' => '/',
        'berita' => '/berita',
        'berita-terkini' => '/berita',
        'artikel' => '/berita?kategori=1',
        'photo-galery' => '/galeri',
        'video-gallery' => '/video',
        'hubungi-kami' => '/hubungi-kami',
        'alamat' => '/hubungi-kami',
        'sosial-media' => '/hubungi-kami',
        'pengumuman' => '/pengumuman',
        'penerimaan-pegawai' => '/pengumuman?kategori=7',
        'zona-integritas' => '/reformasi-birokrasi/zona-integritas',
        'profil-hakim-dan-pegawai' => '/pegawai',
        'faq' => '/faq',
    ];

    public static function resolve(NavigationMenu $menu): string
    {
        $external = trim(str_replace('{url}', '', (string) $menu->menu_external_link));
        if ($external !== '') {
            return ContentHtml::rewriteUrl($external);
        }

        if ((int) $menu->menu_data > 0) {
            return '/halaman/'.(int) $menu->menu_data;
        }

        return self::SLUG_ROUTES[self::lastSlug($menu)] ?? '#';
    }

    public static function opensNewTab(NavigationMenu $menu, string $url): bool
    {
        if ((int) $menu->new_tab === 1) {
            return true;
        }

        return preg_match('#^https?://#i', $url) === 1;
    }

    private static function lastSlug(NavigationMenu $menu): string
    {
        // Sebagian slug lama tercampur HTML (mis. "\n<div style=/artikel"), ambil segmen terakhirnya saja.
        $slug = trim((string) $menu->menu_slug);
        $slug = (string) Str::afterLast($slug, '/');

        return $slug !== '' ? Str::slug($slug) : Str::slug((string) $menu->menu_name);
    }
}
