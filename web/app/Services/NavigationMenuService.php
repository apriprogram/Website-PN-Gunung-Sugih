<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\NavigationMenu;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Collection as BaseCollection;
use Illuminate\Support\Str;

/**
 * Logika menu navigasi (tabel `menu_navigasi`): menyusun pohon dari satu kali query,
 * pilihan induk, jenis tautan, dan slug otomatis.
 *
 * Data lama memuat menu "yatim" (parent_id menunjuk menu yang sudah dihapus); menu itu
 * ditampilkan di tingkat teratas dengan tanda `orphan` agar tetap bisa dikelola.
 */
final class NavigationMenuService
{
    public const LINK_PAGE = 'page';

    public const LINK_EXTERNAL = 'external';

    public const LINK_AUTO = 'auto';

    public const LINK_TYPES = [
        self::LINK_PAGE => 'Halaman',
        self::LINK_EXTERNAL => 'Tautan eksternal',
        self::LINK_AUTO => 'Otomatis',
    ];

    /** Batas kedalaman penelusuran untuk berjaga-jaga dari data berputar (A induk B, B induk A). */
    private const MAX_DEPTH = 20;

    /** @return Collection<int, NavigationMenu> */
    public function all(): Collection
    {
        return NavigationMenu::query()
            ->select(['id', 'parent_id', 'menu_name', 'menu_slug', 'menu_data', 'menu_external_link', 'new_tab', 'menu_status', 'menu_date', 'updated_at'])
            ->with('page:id_pages,judul,status')
            ->orderBy('id')
            ->get();
    }

    public static function linkType(NavigationMenu $menu): string
    {
        if (trim(str_replace('{url}', '', (string) $menu->menu_external_link)) !== '') {
            return self::LINK_EXTERNAL;
        }

        return (int) $menu->menu_data > 0 ? self::LINK_PAGE : self::LINK_AUTO;
    }

    /**
     * Susun pohon. Bila ada filter, simpul yang tidak cocok tetap disertakan sebagai konteks
     * selama salah satu turunannya cocok (`matched` = false).
     *
     * @param  Collection<int, NavigationMenu>  $menus
     * @return list<array{menu: NavigationMenu, depth: int, orphan: bool, matched: bool, children: list<array<string, mixed>>}>
     */
    public function tree(Collection $menus, string $search = '', ?int $status = null): array
    {
        $byParent = $menus->groupBy('parent_id');
        $ids = $menus->pluck('id')->flip();
        $search = Str::lower(trim($search));

        $matches = static function (NavigationMenu $menu) use ($search, $status): bool {
            if ($status !== null && (int) $menu->menu_status !== $status) {
                return false;
            }
            if ($search === '') {
                return true;
            }

            $haystack = Str::lower(implode(' ', [$menu->menu_name, $menu->menu_slug, $menu->menu_external_link, $menu->page?->judul]));

            return str_contains($haystack, $search);
        };

        $visited = [];
        $build = function (NavigationMenu $menu, int $depth, bool $orphan) use (&$build, &$visited, $byParent, $matches): ?array {
            if (isset($visited[$menu->id]) || $depth > self::MAX_DEPTH) {
                return null;
            }
            $visited[$menu->id] = true;

            $children = [];
            foreach ($byParent->get($menu->id, []) as $child) {
                $node = $build($child, $depth + 1, false);
                if ($node !== null) {
                    $children[] = $node;
                }
            }

            $matched = $matches($menu);
            if (! $matched && $children === []) {
                return null;
            }

            return ['menu' => $menu, 'depth' => $depth, 'orphan' => $orphan, 'matched' => $matched, 'children' => $children];
        };

        $roots = $menus->filter(static fn (NavigationMenu $m): bool => (int) $m->parent_id === 0 || ! $ids->has($m->parent_id));

        $tree = [];
        foreach ($roots as $root) {
            $node = $build($root, 0, (int) $root->parent_id !== 0);
            if ($node !== null) {
                $tree[] = $node;
            }
        }

        return $tree;
    }

    /**
     * Pilihan induk berurutan sesuai pohon. `$exclude` beserta seluruh turunannya tidak boleh dipilih.
     *
     * @param  Collection<int, NavigationMenu>  $menus
     * @return list<array{value: int, label: string, depth: int, active: bool}>
     */
    public function parentOptions(Collection $menus, ?NavigationMenu $exclude = null): array
    {
        $blocked = $exclude !== null ? [$exclude->id, ...$this->descendantIds($menus, $exclude->id)] : [];
        $options = [];

        $walk = static function (array $nodes) use (&$walk, &$options, $blocked): void {
            foreach ($nodes as $node) {
                /** @var NavigationMenu $menu */
                $menu = $node['menu'];
                if (in_array($menu->id, $blocked, true)) {
                    continue;
                }
                $options[] = [
                    'value' => $menu->id,
                    'label' => trim((string) $menu->menu_name),
                    'depth' => $node['depth'],
                    'active' => (int) $menu->menu_status === 1,
                ];
                $walk($node['children']);
            }
        };
        $walk($this->tree($menus));

        return $options;
    }

    /**
     * @param  Collection<int, NavigationMenu>  $menus
     * @return list<int>
     */
    public function descendantIds(Collection $menus, int $id): array
    {
        $byParent = $menus->groupBy('parent_id');
        $result = [];
        $queue = [$id];

        while ($queue !== []) {
            $current = array_shift($queue);
            foreach ($byParent->get($current, []) as $child) {
                if (! in_array($child->id, $result, true) && $child->id !== $id) {
                    $result[] = $child->id;
                    $queue[] = $child->id;
                }
            }
        }

        return $result;
    }

    /**
     * Simpan menu dari data tervalidasi (lihat NavigationMenuRequest).
     *
     * @param  array{menu_name: string, parent_id: int, link_type: string, menu_data?: int|null, menu_external_link?: string|null, new_tab: bool, menu_status: bool}  $data
     */
    public function save(NavigationMenu $menu, array $data): NavigationMenu
    {
        $parentId = (int) $data['parent_id'];
        $name = trim($data['menu_name']);
        $nameOrParentChanged = ! $menu->exists || $menu->menu_name !== $name || (int) $menu->parent_id !== $parentId;

        $menu->fill([
            'menu_name' => $name,
            'parent_id' => $parentId,
            'menu_data' => $data['link_type'] === self::LINK_PAGE ? (int) ($data['menu_data'] ?? 0) : 0,
            'menu_external_link' => $data['link_type'] === self::LINK_EXTERNAL ? trim((string) ($data['menu_external_link'] ?? '')) : null,
            'new_tab' => $data['new_tab'] ? 1 : 0,
            'menu_status' => $data['menu_status'] ? 1 : 0,
            'menu_date' => now(),
        ]);

        // Slug lama dipertahankan kecuali nama/induk berubah atau slug lama rusak (mis. tercampur HTML).
        if ($nameOrParentChanged || ! self::isCleanSlug((string) $menu->menu_slug)) {
            $menu->menu_slug = $this->slugFor($name, $parentId);
        }

        $menu->save();

        return $menu;
    }

    /** Slug menu: slug induk + '/' + slug nama (menu utama: slug nama saja). */
    public function slugFor(string $name, int $parentId): string
    {
        $own = Str::slug($name) ?: 'menu';
        if ($parentId === 0) {
            return $own;
        }

        $byId = NavigationMenu::query()->get(['id', 'parent_id', 'menu_name', 'menu_slug'])->keyBy('id');
        $parentPath = $this->pathFor($parentId, $byId);

        return $parentPath !== '' ? $parentPath.'/'.$own : $own;
    }

    public static function isCleanSlug(string $slug): bool
    {
        return preg_match('#^[a-z0-9-]+(?:/[a-z0-9-]+)*$#', $slug) === 1;
    }

    /**
     * Jalur slug sebuah menu: slug tersimpan bila bersih, selain itu disusun dari nama leluhur.
     *
     * @param  BaseCollection<int, NavigationMenu>  $byId
     */
    private function pathFor(int $id, BaseCollection $byId, int $depth = 0): string
    {
        $menu = $byId->get($id);
        if ($menu === null || $depth > self::MAX_DEPTH) {
            return '';
        }

        $slug = trim((string) $menu->menu_slug);
        if (self::isCleanSlug($slug)) {
            return $slug;
        }

        $own = Str::slug((string) $menu->menu_name) ?: 'menu';
        $parent = (int) $menu->parent_id > 0 ? $this->pathFor((int) $menu->parent_id, $byId, $depth + 1) : '';

        return $parent !== '' ? $parent.'/'.$own : $own;
    }
}
