<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Models\NavigationMenu;
use App\Models\PageFile;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PageTest extends TestCase
{
    use SiteTestHelpers;

    public function test_show_page_with_files_and_menu_breadcrumb(): void
    {
        $page = $this->makePage(['judul' => 'Maklumat Pelayanan', 'deskripsi' => '<p><a href="https://www.pn-gunungsugih.go.id/berita">Berita</a></p>']);
        PageFile::query()->create(['id_pages' => $page->id_pages, 'nm_files' => 'maklumat.pdf', 'date_upload' => now()]);
        $parent = NavigationMenu::query()->create(['menu_name' => 'Layanan Publik', 'menu_slug' => 'layanan-publik', 'parent_id' => 0]);
        NavigationMenu::query()->create(['menu_name' => 'Maklumat Pelayanan', 'menu_slug' => 'layanan-publik/maklumat', 'parent_id' => $parent->id, 'menu_data' => $page->id_pages]);
        NavigationMenu::query()->create(['menu_name' => 'Standar Pelayanan', 'menu_slug' => 'layanan-publik/standar', 'parent_id' => $parent->id, 'menu_external_link' => '/page/'.md5((string) $page->id_pages)]);

        $this->get('/halaman/'.$page->id_pages.'/maklumat-pelayanan')
            ->assertOk()
            ->assertInertia(fn (Assert $inertia) => $inertia
                ->component('site/pages/show')
                ->where('page.title', 'Maklumat Pelayanan')
                ->where('page.hits', 1)
                // Tautan domain lama di konten diubah menjadi tautan internal.
                ->where('page.content', '<p><a href="/berita">Berita</a></p>')
                ->where('page.files.0.name', 'maklumat.pdf')
                ->where('breadcrumbs.0.label', 'Layanan Publik')
                ->where('breadcrumbs.1.label', 'Maklumat Pelayanan')
                ->where('section.label', 'Layanan Publik')
                ->has('section.items', 2)
                // Tautan menu lama /page/{md5} langsung diarahkan ke URL halaman baru.
                ->where('site.menu.0.children.1.url', '/halaman/'.$page->id_pages.'/maklumat-pelayanan'));
    }

    public function test_draft_or_missing_page_returns_404(): void
    {
        $draft = $this->makePage(['judul' => 'Halaman Draf', 'status' => 0]);

        $this->get('/halaman/'.$draft->id_pages)
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('site/not-found'));

        $this->get('/halaman/987654')->assertNotFound();
    }

    public function test_legacy_page_urls_redirect_by_md5_or_id(): void
    {
        $page = $this->makePage(['judul' => 'Sejarah Pengadilan']);
        $target = '/halaman/'.$page->id_pages.'/sejarah-pengadilan';

        $this->get('/page/'.md5((string) $page->id_pages))->assertStatus(301)->assertRedirect($target);
        $this->get('/page/'.$page->id_pages)->assertStatus(301)->assertRedirect($target);
        $this->get('/tentang-pengadilan/sejarah-pengadilan/'.md5((string) $page->id_pages))->assertStatus(301)->assertRedirect($target);
        $this->get('/layanan-hukum/sejarah/'.$page->id_pages)->assertStatus(301)->assertRedirect($target);

        $this->get('/page/'.md5('tidak-ada'))->assertNotFound();
    }
}
