<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\System\NavigationMenuRequest;
use App\Http\Resources\Admin\NavigationMenuResource;
use App\Models\NavigationMenu;
use App\Models\Page;
use App\Services\ActivityLogger;
use App\Services\NavigationMenuService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Menu navigasi website dalam bentuk pohon (menu utama → submenu → sub-submenu). */
class NavigationMenuController extends Controller
{
    public function __construct(private readonly NavigationMenuService $menus)
    {
    }

    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'status' => in_array($request->query('status'), ['0', '1'], true) ? (string) $request->query('status') : '',
        ];

        $all = $this->menus->all();
        $tree = $this->menus->tree($all, $filters['q'], $filters['status'] === '' ? null : (int) $filters['status']);

        return Inertia::render('admin/system/menus/index', [
            'tree' => NavigationMenuResource::tree($tree),
            'filters' => $filters,
            'counts' => [
                'all' => $all->count(),
                'active' => $all->where('menu_status', 1)->count(),
                'inactive' => $all->where('menu_status', 0)->count(),
            ],
        ]);
    }

    public function show(NavigationMenu $menu): NavigationMenuResource
    {
        $menu->load(['page:id_pages,judul,status', 'parent:id,menu_name'])->loadCount('children');

        return NavigationMenuResource::make($menu);
    }

    public function create(Request $request): Response
    {
        $all = $this->menus->all();
        $parentId = (int) $request->query('parent', 0);

        return Inertia::render('admin/system/menus/form', [
            'menu' => null,
            'defaultParentId' => $all->contains('id', $parentId) ? $parentId : 0,
            ...$this->formOptions($all),
        ]);
    }

    public function store(NavigationMenuRequest $request): RedirectResponse
    {
        $menu = $this->menus->save(new NavigationMenu(), $request->validated());

        ActivityLogger::log('menu', $menu->id, "tambah menu: {$menu->menu_name}");

        return to_route('admin.menus.index')->with('success', 'Menu berhasil ditambahkan.');
    }

    public function edit(NavigationMenu $menu): Response
    {
        $all = $this->menus->all();
        $menu->load('page:id_pages,judul,status');

        // Menu yatim (data lama): induknya sudah terhapus. Tampilkan sebagai pilihan tersendiri agar form
        // jujur menampilkan kondisi saat ini; menyimpan tanpa mengubah induk tetap diizinkan.
        $parentId = (int) $menu->parent_id;
        $orphanParentId = $parentId > 0 && ! $all->contains('id', $parentId) ? $parentId : null;

        return Inertia::render('admin/system/menus/form', [
            'menu' => NavigationMenuResource::make($menu)->resolve(),
            'defaultParentId' => $parentId,
            'orphanParentId' => $orphanParentId,
            ...$this->formOptions($all, $menu),
        ]);
    }

    public function update(NavigationMenuRequest $request, NavigationMenu $menu): RedirectResponse
    {
        $this->menus->save($menu, $request->validated());

        ActivityLogger::log('menu', $menu->id, "ubah menu: {$menu->menu_name}");

        return to_route('admin.menus.index')->with('success', 'Menu berhasil diperbarui.');
    }

    public function destroy(NavigationMenu $menu): RedirectResponse
    {
        $children = $menu->children()->count();
        if ($children > 0) {
            return back()->with('error', "Menu \"{$menu->menu_name}\" masih memiliki {$children} submenu. Hapus atau pindahkan submenunya terlebih dahulu.");
        }

        $name = $menu->menu_name;
        $menu->delete();

        ActivityLogger::log('menu', $menu->id, "hapus menu: {$name}");

        return back()->with('success', 'Menu berhasil dihapus.');
    }

    /**
     * @param  Collection<int, NavigationMenu>  $all
     * @return array<string, mixed>
     */
    private function formOptions(Collection $all, ?NavigationMenu $menu = null): array
    {
        return [
            'parentOptions' => $this->menus->parentOptions($all, $menu),
            'pageOptions' => Page::query()
                ->select(['id_pages', 'judul', 'status'])
                ->orderBy('judul')
                ->get()
                ->map(static fn (Page $page): array => [
                    'value' => $page->id_pages,
                    'label' => trim((string) $page->judul) ?: "Halaman #{$page->id_pages}",
                    'published' => (int) $page->status === 1,
                ])
                ->all(),
            'linkTypeOptions' => collect(NavigationMenuService::LINK_TYPES)
                ->map(static fn (string $label, string $value): array => ['value' => $value, 'label' => $label])
                ->values()
                ->all(),
        ];
    }
}
