<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site\Support;

use App\Models\NavigationMenu;
use App\Models\Page;
use App\Support\ContentHtml;
use App\Support\MenuUrl;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * Menu navigasi website publik (pohon `menu_navigasi` aktif) dan penyelarasan tautan lama.
 *
 * Tautan lama seperti `/page/{md5(id)}` atau `/layanan-hukum/{slug}/{md5(id)}` langsung diubah ke URL
 * halaman baru agar menu tidak perlu melewati redirect dan status aktif menu dapat dihitung.
 */
final class SiteNavigation
{
    public const CACHE_TTL = 300;

    private const MAX_DEPTH = 6;

    private const LEGACY_SECTIONS = 'tentang-pengadilan|layanan-publik|layanan-hukum|hubungi-kami|reformasi-birokrasi';

    /** URL lama → URL baru (sama dengan redirect di routes/public.php). */
    private const REDIRECTS = [
        '/beranda' => '/',
        '/berita/berita-terkini' => '/berita',
        '/berita/video' => '/video',
        '/layanan-publik/pengumuman' => '/pengumuman',
        '/hubungi-kami/alamat' => '/hubungi-kami',
        '/hubungi-kami/sosial-media' => '/hubungi-kami',
    ];

    /** @var array<int, string>|null */
    private ?array $pageTitles = null;

    /**
     * @return list<array{id: int, label: string, url: string, match: string|null, newTab: bool, children: list<array<string, mixed>>}>
     */
    public function tree(): array
    {
        return Cache::remember('site:menu', self::CACHE_TTL, fn (): array => $this->buildTree());
    }

    /**
     * Jejak menu (induk → anak) yang menautkan ke path tertentu, mis. `/halaman/62`.
     *
     * @return list<array{label: string, url: string|null}>
     */
    public function trail(string $match): array
    {
        $path = $this->findPath($this->tree(), $match);

        return array_map(static fn (array $item): array => [
            'label' => $item['label'],
            'url' => $item['url'] === '#' ? null : $item['url'],
        ], $path);
    }

    /**
     * Menu induk dari item yang menautkan ke path tertentu beserta seluruh anaknya (untuk navigasi samping).
     *
     * @return array{label: string, items: list<array{label: string, url: string, newTab: bool, active: bool}>}|null
     */
    public function section(string $match): ?array
    {
        $path = $this->findPath($this->tree(), $match);
        if ($path === []) {
            return null;
        }

        $current = $path[count($path) - 1];
        $parent = count($path) > 1 ? $path[count($path) - 2] : null;
        $source = $current['children'] !== [] ? $current : $parent;
        if ($source === null) {
            return null;
        }

        return [
            'label' => $source['label'],
            'items' => array_map(static fn (array $item): array => [
                'label' => $item['label'],
                'url' => $item['url'],
                'newTab' => $item['newTab'],
                'active' => $item['match'] === $match,
            ], array_values(array_filter($source['children'], static fn (array $item): bool => $item['url'] !== '#'))),
        ];
    }

    /** Ubah tautan (menu, tombol slide) menjadi URL publik baru bila berasal dari website lama. */
    public function canonical(string $url): string
    {
        $url = ContentHtml::rewriteUrl(trim(str_replace('{url}', '', $url)));
        if ($url === '' || ! str_starts_with($url, '/') || str_starts_with($url, '//')) {
            return $url === '' ? '#' : $url;
        }

        $path = '/'.trim((string) parse_url($url, PHP_URL_PATH), '/');

        if (isset(self::REDIRECTS[$path])) {
            return self::REDIRECTS[$path];
        }

        if (preg_match('#^/layanan-publik/pengumuman/kategori/(\d+)$#', $path, $m) === 1) {
            return '/pengumuman?kategori='.$m[1];
        }

        if (preg_match('#^/page/([A-Za-z0-9]+)$#', $path, $m) === 1
            || preg_match('#^/(?:'.self::LEGACY_SECTIONS.')/[^/]+/([A-Za-z0-9]+)$#', $path, $m) === 1
            || preg_match('#^/halaman/(\d+)$#', $path, $m) === 1) {
            $id = $this->pageIdFromKey($m[1]);
            if ($id !== null) {
                return $this->pageUrl($id);
            }
        }

        return $url;
    }

    /** Id halaman dari kunci URL lama: angka atau md5(id). */
    public function pageIdFromKey(string $key): ?int
    {
        $titles = $this->pageTitles();

        if (ctype_digit($key)) {
            return isset($titles[(int) $key]) ? (int) $key : null;
        }

        if (preg_match('/^[a-f0-9]{32}$/i', $key) !== 1) {
            return null;
        }

        foreach (array_keys($titles) as $id) {
            if (hash_equals(md5((string) $id), strtolower($key))) {
                return $id;
            }
        }

        return null;
    }

    public function pageUrl(int $id): string
    {
        $slug = Str::slug($this->pageTitles()[$id] ?? '') ?: 'halaman';

        return '/halaman/'.$id.'/'.$slug;
    }

    /** @return array<int, string> */
    private function pageTitles(): array
    {
        return $this->pageTitles ??= Cache::remember('site:page-titles', self::CACHE_TTL, static fn (): array => Page::query()
            ->pluck('judul', 'id_pages')
            ->map(static fn ($title): string => (string) $title)
            ->all());
    }

    /** @return list<array<string, mixed>> */
    private function buildTree(): array
    {
        /** @var Collection<int, Collection<int, NavigationMenu>> $byParent */
        $byParent = NavigationMenu::query()
            ->active()
            ->ordered()
            ->get(['id', 'parent_id', 'menu_name', 'menu_slug', 'menu_data', 'menu_external_link', 'new_tab'])
            ->groupBy('parent_id');

        return $this->branch($byParent, 0, 0);
    }

    /**
     * @param  Collection<int, Collection<int, NavigationMenu>>  $byParent
     * @return list<array<string, mixed>>
     */
    private function branch(Collection $byParent, int $parentId, int $depth): array
    {
        if ($depth >= self::MAX_DEPTH) {
            return [];
        }

        $items = [];
        foreach ($byParent->get($parentId, collect()) as $menu) {
            $url = $this->canonical(MenuUrl::resolve($menu));

            $items[] = [
                'id' => $menu->id,
                'label' => trim($menu->menu_name),
                'url' => $url,
                'match' => $this->matchKey($url),
                'newTab' => MenuUrl::opensNewTab($menu, $url),
                'children' => $this->branch($byParent, $menu->id, $depth + 1),
            ];
        }

        return $items;
    }

    /** Path pembanding status aktif (tanpa query & tanpa slug halaman). */
    private function matchKey(string $url): ?string
    {
        if ($url === '#' || ! str_starts_with($url, '/') || str_starts_with($url, '//')) {
            return null;
        }

        $path = '/'.trim((string) parse_url($url, PHP_URL_PATH), '/');

        return preg_match('#^(/halaman/\d+)#', $path, $m) === 1 ? $m[1] : $path;
    }

    /**
     * @param  list<array<string, mixed>>  $items
     * @return list<array<string, mixed>>
     */
    private function findPath(array $items, string $match): array
    {
        foreach ($items as $item) {
            if ($item['match'] === $match) {
                return [$item];
            }

            $childPath = $this->findPath($item['children'], $match);
            if ($childPath !== []) {
                return [$item, ...$childPath];
            }
        }

        return [];
    }
}
