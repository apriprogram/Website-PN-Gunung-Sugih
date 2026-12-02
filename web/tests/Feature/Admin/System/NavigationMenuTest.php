<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use App\Models\NavigationMenu;
use App\Models\Page;
use Tests\TestCase;

class NavigationMenuTest extends TestCase
{
    private function menu(string $name, int $parentId = 0, array $attributes = []): NavigationMenu
    {
        return NavigationMenu::query()->create([
            'menu_name' => $name,
            'parent_id' => $parentId,
            'menu_slug' => str($name)->slug()->toString(),
            ...$attributes,
        ]);
    }

    public function test_index_builds_tree_with_orphans(): void
    {
        $this->actingAsAdmin();
        $root = $this->menu('Tentang Pengadilan');
        $child = $this->menu('Profil Pengadilan', $root->id);
        $this->menu('Sejarah', $child->id, ['menu_external_link' => 'https://example.go.id/sejarah']);
        $this->menu('Menu Yatim', 999999);

        $this->get(route('admin.menus.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/system/menus/index')
                ->has('tree', 2)
                ->where('tree.0.name', 'Tentang Pengadilan')
                ->where('tree.0.children.0.name', 'Profil Pengadilan')
                ->where('tree.0.children.0.children.0.linkType', 'external')
                ->where('tree.0.children.0.children.0.url', 'https://example.go.id/sejarah')
                ->where('tree.1.name', 'Menu Yatim')
                ->where('tree.1.orphan', true)
                ->where('counts.all', 4));
    }

    public function test_index_filter_keeps_parent_as_context(): void
    {
        $this->actingAsAdmin();
        $root = $this->menu('Layanan Publik');
        $this->menu('PTSP', $root->id, ['menu_status' => 0]);
        $this->menu('Pengaduan', $root->id);

        $this->get(route('admin.menus.index', ['status' => '0']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('tree', 1)
                ->where('tree.0.matched', false)
                ->has('tree.0.children', 1)
                ->where('tree.0.children.0.name', 'PTSP')
                ->where('tree.0.children.0.matched', true));
    }

    public function test_show_returns_json_with_resolved_url(): void
    {
        $this->actingAsAdmin();
        $page = Page::query()->create(['judul' => 'Visi Misi', 'deskripsi' => '<p>Isi</p>', 'status' => 1]);
        $root = $this->menu('Tentang');
        $menu = $this->menu('Visi Misi', $root->id, ['menu_data' => $page->id_pages]);

        $this->getJson(route('admin.menus.show', $menu))
            ->assertOk()
            ->assertJsonPath('data.linkType', 'page')
            ->assertJsonPath('data.url', '/halaman/'.$page->id_pages)
            ->assertJsonPath('data.page.title', 'Visi Misi')
            ->assertJsonPath('data.parent.name', 'Tentang')
            ->assertJsonPath('data.childrenCount', 0);
    }

    public function test_store_page_menu_builds_slug_from_parent(): void
    {
        $this->actingAsAdmin();
        $page = Page::query()->create(['judul' => 'PTSP', 'status' => 1]);
        $root = $this->menu('Layanan Publik', 0, ['menu_slug' => 'layanan-publik']);

        $this->post(route('admin.menus.store'), [
            'menu_name' => 'Jenis Layanan',
            'parent_id' => $root->id,
            'link_type' => 'page',
            'menu_data' => $page->id_pages,
            'new_tab' => false,
            'menu_status' => true,
        ])->assertRedirect(route('admin.menus.index'));

        $this->assertDatabaseHas('menu_navigasi', [
            'menu_name' => 'Jenis Layanan',
            'parent_id' => $root->id,
            'menu_slug' => 'layanan-publik/jenis-layanan',
            'menu_data' => $page->id_pages,
            'menu_external_link' => null,
            'menu_status' => 1,
        ]);
        $this->assertNotNull(NavigationMenu::query()->where('menu_name', 'Jenis Layanan')->value('menu_date'));
        $this->assertDatabaseHas('activity_records', ['model_name' => 'menu']);
    }

    public function test_store_external_and_automatic_menus(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.menus.store'), [
            'menu_name' => 'Alamat',
            'parent_id' => 0,
            'link_type' => 'external',
            'menu_external_link' => '{url}/hubungi-kami',
            'menu_data' => 5,
            'new_tab' => true,
            'menu_status' => true,
        ])->assertRedirect(route('admin.menus.index'));
        $this->assertDatabaseHas('menu_navigasi', ['menu_name' => 'Alamat', 'menu_slug' => 'alamat', 'menu_external_link' => '{url}/hubungi-kami', 'menu_data' => 0, 'new_tab' => 1]);

        $this->post(route('admin.menus.store'), [
            'menu_name' => 'Berita',
            'parent_id' => 0,
            'link_type' => 'auto',
            'menu_external_link' => 'https://diabaikan.test',
            'new_tab' => false,
            'menu_status' => false,
        ])->assertRedirect(route('admin.menus.index'));
        $this->assertDatabaseHas('menu_navigasi', ['menu_name' => 'Berita', 'menu_external_link' => null, 'menu_data' => 0, 'menu_status' => 0]);
    }

    public function test_store_validates_link_requirements(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.menus.store'), ['menu_name' => '', 'parent_id' => 0, 'link_type' => 'page'])
            ->assertSessionHasErrors(['menu_name', 'menu_data']);

        $this->post(route('admin.menus.store'), ['menu_name' => 'X', 'parent_id' => 0, 'link_type' => 'external', 'menu_external_link' => 'bukan tautan'])
            ->assertSessionHasErrors(['menu_external_link']);

        $this->post(route('admin.menus.store'), ['menu_name' => 'X', 'parent_id' => 999999, 'link_type' => 'auto'])
            ->assertSessionHasErrors(['parent_id']);
    }

    public function test_update_rejects_own_descendant_as_parent(): void
    {
        $this->actingAsAdmin();
        $root = $this->menu('Induk');
        $child = $this->menu('Anak', $root->id);

        $this->put(route('admin.menus.update', $root), ['menu_name' => 'Induk', 'parent_id' => $child->id, 'link_type' => 'auto'])
            ->assertSessionHasErrors(['parent_id']);

        $this->put(route('admin.menus.update', $root), ['menu_name' => 'Induk', 'parent_id' => $root->id, 'link_type' => 'auto'])
            ->assertSessionHasErrors(['parent_id']);
    }

    public function test_update_changes_name_and_slug(): void
    {
        $this->actingAsAdmin();
        $root = $this->menu('Reformasi Birokrasi', 0, ['menu_slug' => 'reformasi-birokrasi']);
        $menu = $this->menu('Zona', $root->id, ['menu_slug' => "\n<div style=/zona"]);

        $this->put(route('admin.menus.update', $menu), [
            'menu_name' => 'Zona Integritas',
            'parent_id' => $root->id,
            'link_type' => 'auto',
            'menu_status' => true,
        ])->assertRedirect(route('admin.menus.index'));

        $this->assertDatabaseHas('menu_navigasi', ['id' => $menu->id, 'menu_name' => 'Zona Integritas', 'menu_slug' => 'reformasi-birokrasi/zona-integritas']);
    }

    public function test_destroy_refuses_menu_with_submenu(): void
    {
        $this->actingAsAdmin();
        $root = $this->menu('Induk');
        $this->menu('Anak', $root->id);

        $this->from(route('admin.menus.index'))
            ->delete(route('admin.menus.destroy', $root))
            ->assertRedirect(route('admin.menus.index'))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('menu_navigasi', ['id' => $root->id]);
    }

    public function test_destroy_deletes_menu_without_submenu(): void
    {
        $this->actingAsAdmin();
        $menu = $this->menu('Daun');

        $this->delete(route('admin.menus.destroy', $menu))->assertRedirect()->assertSessionHas('success');
        $this->assertDatabaseMissing('menu_navigasi', ['id' => $menu->id]);
    }

    public function test_create_and_edit_pages_render_options(): void
    {
        $this->actingAsAdmin();
        $root = $this->menu('Induk');
        $child = $this->menu('Anak', $root->id);

        $this->get(route('admin.menus.create', ['parent' => $root->id]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/system/menus/form')->where('defaultParentId', $root->id)->has('parentOptions', 2));

        $this->get(route('admin.menus.edit', $root))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('menu.id', $root->id)->has('parentOptions', 0));

        $this->get(route('admin.menus.edit', $child))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('parentOptions', 1)->where('parentOptions.0.value', $root->id));
    }

    public function test_emoji_is_rejected_without_server_error(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.menus.store'), [
            'menu_name' => "Menu \u{1F600}",
            'parent_id' => 0,
            'link_type' => 'external',
            'menu_external_link' => "https://example.go.id/\u{1F600}",
        ])->assertStatus(302)->assertSessionHasErrors(['menu_name', 'menu_external_link']);

        $this->get(route('admin.menus.index', ['q' => "\u{1F600}"]))->assertOk();
    }

    public function test_orphan_menu_can_be_saved_while_parent_is_unchanged(): void
    {
        $this->actingAsAdmin();
        $orphan = $this->menu('Delegasi', 999999, ['menu_slug' => "\n<div style=/delegasi"]);

        $this->get(route('admin.menus.edit', $orphan))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('orphanParentId', 999999)->where('defaultParentId', 999999));

        $this->put(route('admin.menus.update', $orphan), ['menu_name' => 'Delegasi Perkara', 'parent_id' => 999999, 'link_type' => 'auto', 'menu_status' => true])
            ->assertRedirect(route('admin.menus.index'));
        $this->assertDatabaseHas('menu_navigasi', ['id' => $orphan->id, 'menu_name' => 'Delegasi Perkara', 'parent_id' => 999999, 'menu_slug' => 'delegasi-perkara']);

        // Induk hilang lain tetap ditolak; memindahkan ke induk yang ada diizinkan.
        $this->put(route('admin.menus.update', $orphan), ['menu_name' => 'Delegasi Perkara', 'parent_id' => 999998, 'link_type' => 'auto'])
            ->assertSessionHasErrors(['parent_id']);

        $root = $this->menu('Layanan Publik');
        $this->put(route('admin.menus.update', $orphan), ['menu_name' => 'Delegasi Perkara', 'parent_id' => $root->id, 'link_type' => 'auto', 'menu_status' => true])
            ->assertRedirect(route('admin.menus.index'));
        $this->assertDatabaseHas('menu_navigasi', ['id' => $orphan->id, 'parent_id' => $root->id]);
    }

    public function test_link_validation_rejects_unsafe_values(): void
    {
        $this->actingAsAdmin();

        $rejected = [
            '{url}javascript:alert(1)', '{url}', '//evil.test/x', '{url}//evil.test', '/\\evil.test', 'javascript:alert(1)',
            'data:text/html,x', '{url}https://evil.test', 'https://ok.test/{url}', '/a b', "/a\tb", 'evil.test',
        ];
        foreach ($rejected as $link) {
            $this->post(route('admin.menus.store'), ['menu_name' => 'Uji', 'parent_id' => 0, 'link_type' => 'external', 'menu_external_link' => $link])
                ->assertSessionHasErrors(['menu_external_link']);
        }

        $accepted = ['{url}/hubungi-kami/alamat', '/page/c9f0f895fb98ab9159f51fd0297e236d', 'https://sipp.pn-gunungsugih.go.id/statistik_perkara'];
        foreach ($accepted as $link) {
            $this->post(route('admin.menus.store'), ['menu_name' => 'Uji', 'parent_id' => 0, 'link_type' => 'external', 'menu_external_link' => $link])
                ->assertSessionHasNoErrors();
        }
    }
}
