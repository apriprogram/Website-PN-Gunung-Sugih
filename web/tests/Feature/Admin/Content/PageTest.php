<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Content;

use App\Models\NavigationMenu;
use App\Models\Page;
use App\Models\PageFile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Admin\Content\Concerns\FakesMediaDisk;
use Tests\TestCase;

class PageTest extends TestCase
{
    use FakesMediaDisk;

    private function makePage(array $attributes = []): Page
    {
        return Page::query()->create([
            'judul' => 'Sejarah Pengadilan',
            'deskripsi' => '<p>Sejarah singkat.</p>',
            'status' => 1,
            'date_post' => '2026-01-01 08:00:00',
            'last_update' => '2026-01-02 08:00:00',
            ...$attributes,
        ]);
    }

    public function test_index_supports_sort_per_page_and_thumbnail(): void
    {
        $this->actingAsAdmin();
        $this->makePage(['judul' => 'Bravo']);
        $this->makePage(['judul' => 'Alfa', 'deskripsi' => '<p>Teks</p><img alt="x" src="https://media.example/foto.jpg">']);
        $this->makePage(['judul' => 'Charlie']);

        $this->get(route('admin.pages.index', ['sort' => 'title_asc', 'per_page' => 10]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.sort', 'title_asc')
                ->where('filters.per_page', '10')
                ->where('pages.meta.per_page', 10)
                ->where('pages.data.0.title', 'Alfa')
                ->where('pages.data.0.thumbnailUrl', 'https://media.example/foto.jpg')
                ->where('pages.data.1.thumbnailUrl', null)
                ->where('pages.data.2.title', 'Charlie'));

        // Nilai di luar pilihan kembali ke bawaan.
        $this->get(route('admin.pages.index', ['sort' => 'drop table', 'per_page' => 9999]))
            ->assertInertia(fn (Assert $page) => $page->where('filters.sort', 'updated')->where('filters.per_page', '15'));
    }

    public function test_index_lists_pages_with_menus_and_file_count(): void
    {
        $this->actingAsAdmin();
        $page = $this->makePage();
        $this->makePage(['judul' => 'Halaman Draf', 'deskripsi' => '<p>Draf.</p>', 'status' => 0]);
        NavigationMenu::query()->create(['menu_name' => 'Sejarah', 'menu_data' => $page->id_pages, 'menu_status' => 1]);
        PageFile::query()->create(['id_pages' => $page->id_pages, 'nm_files' => 'sk.pdf', 'date_upload' => now()]);

        $this->get(route('admin.pages.index', ['q' => 'Sejarah']))
            ->assertOk()
            ->assertInertia(fn ($inertia) => $inertia
                ->component('admin/content/pages/index')
                ->has('pages.data', 1)
                ->where('pages.data.0.title', 'Sejarah Pengadilan')
                ->where('pages.data.0.menus.0.name', 'Sejarah')
                ->where('pages.data.0.filesCount', 1)
                ->missing('pages.data.0.content')
                ->where('counts.all', 2)
                ->where('counts.1', 1)
                ->where('counts.0', 1));

        $this->get(route('admin.pages.index', ['status' => 0]))
            ->assertOk()
            ->assertInertia(fn ($inertia) => $inertia->has('pages.data', 1)->where('pages.data.0.title', 'Halaman Draf'));
    }

    public function test_show_returns_json_with_files_and_menus(): void
    {
        $this->actingAsAdmin();
        $page = $this->makePage();
        NavigationMenu::query()->create(['menu_name' => 'Profil', 'menu_data' => $page->id_pages, 'menu_status' => 0]);
        PageFile::query()->create(['id_pages' => $page->id_pages, 'nm_files' => 'struktur.pdf', 'date_upload' => now()]);

        $this->getJson(route('admin.pages.show', $page))
            ->assertOk()
            ->assertJsonPath('data.title', 'Sejarah Pengadilan')
            ->assertJsonPath('data.contentHtml', '<p>Sejarah singkat.</p>')
            ->assertJsonPath('data.menus.0.name', 'Profil')
            ->assertJsonPath('data.menus.0.active', false)
            ->assertJsonPath('data.files.0.name', 'struktur.pdf')
            ->assertJsonPath('data.files.0.extension', 'pdf')
            ->assertJsonPath('data.publicUrl', $page->url());
    }

    public function test_store_creates_page_and_redirects_to_edit(): void
    {
        $user = $this->actingAsAdmin();

        $response = $this->post(route('admin.pages.store'), [
            'judul' => 'Maklumat Pelayanan',
            'status' => true,
            'deskripsi_seo' => '',
            'deskripsi' => '<p>Kami siap melayani.</p>',
        ]);

        $page = Page::query()->where('judul', 'Maklumat Pelayanan')->firstOrFail();
        $response->assertRedirect(route('admin.pages.edit', $page));
        $this->assertSame(1, $page->status);
        $this->assertSame(0, $page->hits);
        $this->assertSame($user->id_user, $page->author);
        $this->assertSame('Maklumat Pelayanan. Kami siap melayani.', $page->deskripsi_seo);
        $this->assertNotNull($page->date_post);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'pages', 'model_id' => $page->id_pages]);
    }

    public function test_store_validates_input(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.pages.store'), [
            'judul' => str_repeat('a', 101),
            'status' => 'x',
            'deskripsi_seo' => str_repeat('b', 256),
            'deskripsi' => '<p>&nbsp;</p>',
        ])->assertSessionHasErrors(['judul', 'status', 'deskripsi_seo', 'deskripsi']);
    }

    public function test_edit_and_update(): void
    {
        $this->actingAsAdmin();
        $page = $this->makePage(['hits' => 40]);

        $this->get(route('admin.pages.edit', $page))
            ->assertOk()
            ->assertInertia(fn ($inertia) => $inertia
                ->component('admin/content/pages/form')
                ->where('page.content', '<p>Sejarah singkat.</p>')
                ->has('page.files', 0));

        $this->put(route('admin.pages.update', $page), [
            'judul' => 'Sejarah PN Gunung Sugih',
            'status' => false,
            'deskripsi_seo' => 'Sejarah berdirinya pengadilan',
            'deskripsi' => '<p>Isi baru.</p>',
        ])->assertRedirect(route('admin.pages.index'));

        $page->refresh();
        $this->assertSame('Sejarah PN Gunung Sugih', $page->judul);
        $this->assertSame(0, $page->status);
        $this->assertSame(40, $page->hits);
        $this->assertSame('Sejarah PN Gunung Sugih. Isi baru.', $page->deskripsi_seo);
    }

    public function test_toggle_status(): void
    {
        $this->actingAsAdmin();
        $page = $this->makePage(['status' => 1]);

        $this->patch(route('admin.pages.status', $page))->assertRedirect()->assertSessionHas('success');
        $this->assertSame(0, $page->refresh()->status);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'pages', 'model_id' => $page->id_pages]);
    }

    public function test_destroy_deletes_page_and_attachment_rows(): void
    {
        $this->actingAsAdmin();
        $page = $this->makePage();
        $file = PageFile::query()->create(['id_pages' => $page->id_pages, 'nm_files' => 'sk.pdf', 'date_upload' => now()]);

        $this->delete(route('admin.pages.destroy', $page))->assertRedirect()->assertSessionHas('success');

        $this->assertDatabaseMissing('tb_pages', ['id_pages' => $page->id_pages]);
        $this->assertDatabaseMissing('tb_files', ['id_files' => $file->id_files]);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'pages', 'model_id' => $page->id_pages]);
    }

    public function test_destroy_is_refused_while_an_active_menu_links_the_page(): void
    {
        $this->actingAsAdmin();
        $page = $this->makePage();
        NavigationMenu::query()->create(['menu_name' => 'Sejarah Singkat', 'menu_data' => $page->id_pages, 'menu_status' => 1]);
        $file = PageFile::query()->create(['id_pages' => $page->id_pages, 'nm_files' => 'sk.pdf', 'date_upload' => now()]);

        $this->from(route('admin.pages.index'))
            ->delete(route('admin.pages.destroy', $page))
            ->assertRedirect(route('admin.pages.index'))
            ->assertSessionHas('error', fn (string $message): bool => str_contains($message, 'Sejarah Singkat'));

        $this->assertDatabaseHas('tb_pages', ['id_pages' => $page->id_pages]);
        $this->assertDatabaseHas('tb_files', ['id_files' => $file->id_files]);
    }

    public function test_destroy_detaches_inactive_menus_and_logs_it(): void
    {
        $this->actingAsAdmin();
        $page = $this->makePage();
        $menu = NavigationMenu::query()->create(['menu_name' => 'Menu Lama', 'menu_data' => $page->id_pages, 'menu_status' => 0]);

        $this->delete(route('admin.pages.destroy', $page))->assertRedirect()->assertSessionHas('success');

        $this->assertDatabaseMissing('tb_pages', ['id_pages' => $page->id_pages]);
        $this->assertDatabaseHas('menu_navigasi', ['id' => $menu->id, 'menu_data' => 0, 'menu_status' => 0]);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'menu', 'model_id' => $menu->id]);
    }

    public function test_delete_on_last_page_clamps_page_number(): void
    {
        $this->actingAsAdmin();
        for ($i = 1; $i <= 16; $i++) {
            $this->makePage(['judul' => "Halaman Paginasi {$i}", 'last_update' => sprintf('2026-01-%02d 08:00:00', $i)]);
        }
        $oldest = Page::query()->where('judul', 'Halaman Paginasi 1')->firstOrFail();

        $this->from(route('admin.pages.index', ['q' => 'Paginasi', 'page' => 2]))
            ->delete(route('admin.pages.destroy', $oldest))
            ->assertRedirect(route('admin.pages.index', ['q' => 'Paginasi', 'page' => 1]));
    }

    public function test_charset_handling_and_non_latin_search(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.pages.store'), ['judul' => 'Profil 🏛️', 'status' => true, 'deskripsi' => '<p>Isi</p>'])
            ->assertSessionHasErrors('judul');

        $this->post(route('admin.pages.store'), ['judul' => 'Profil Pengadilan', 'status' => true, 'deskripsi' => '<p>Motto 🏛 مرحبا</p>'])
            ->assertRedirect();
        $this->assertSame(
            '<p>Motto &#x1F3DB; &#x645;&#x631;&#x62D;&#x628;&#x627;</p>',
            Page::query()->where('judul', 'Profil Pengadilan')->value('deskripsi'),
        );

        $this->get(route('admin.pages.index', ['q' => 'Profil 🏛']))
            ->assertOk()
            ->assertInertia(fn ($inertia) => $inertia->where('pages.data.0.title', 'Profil Pengadilan'));
    }

    public function test_upload_multiple_attachments(): void
    {
        $this->fakeMedia();
        $this->actingAsAdmin();
        $page = $this->makePage();

        $this->from(route('admin.pages.edit', $page))
            ->post(route('admin.pages.files.store', $page), [
                'files' => [
                    UploadedFile::fake()->create('SK Ketua.pdf', 200, 'application/pdf'),
                    UploadedFile::fake()->create('Data Perkara.xlsx', 50, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
                ],
            ])
            ->assertRedirect(route('admin.pages.edit', $page))
            ->assertSessionHas('success', '2 lampiran berhasil diunggah.');

        $files = PageFile::query()->where('id_pages', $page->id_pages)->orderBy('id_files')->get();
        $this->assertCount(2, $files);
        $this->assertMatchesRegularExpression('/^sk-ketua-[a-z0-9]{6}\.pdf$/', $files[0]->nm_files);
        $this->assertMatchesRegularExpression('/^data-perkara-[a-z0-9]{6}\.xlsx$/', $files[1]->nm_files);
        $this->assertNotNull($files[0]->date_upload);
        foreach ($files as $file) {
            Storage::disk('media')->assertExists('dokumen/'.$file->nm_files);
            $this->assertDatabaseHas('activity_records', ['model_name' => 'files', 'model_id' => $file->id_files]);
        }
    }

    public function test_upload_validates_files(): void
    {
        $this->fakeMedia();
        $this->actingAsAdmin();
        $page = $this->makePage();

        $this->post(route('admin.pages.files.store', $page), [])->assertSessionHasErrors('files');

        $this->post(route('admin.pages.files.store', $page), [
            'files' => [
                UploadedFile::fake()->create('skrip.php', 1, 'application/x-php'),
                UploadedFile::fake()->create('besar.pdf', 21000, 'application/pdf'),
            ],
        ])->assertSessionHasErrors(['files.0', 'files.1' => 'Berkas 2 maksimal 20 MB.']);

        $this->assertDatabaseMissing('tb_files', ['id_pages' => $page->id_pages]);
    }

    public function test_delete_attachment_removes_row_only_and_is_scoped_to_page(): void
    {
        $this->fakeMedia();
        Storage::disk('media')->put('dokumen/sk.pdf', 'isi');
        $this->actingAsAdmin();
        $page = $this->makePage();
        $other = $this->makePage(['judul' => 'Halaman Lain']);
        $file = PageFile::query()->create(['id_pages' => $page->id_pages, 'nm_files' => 'sk.pdf', 'date_upload' => now()]);

        $this->delete(route('admin.pages.files.destroy', ['page' => $other, 'file' => $file]))->assertNotFound();
        $this->assertDatabaseHas('tb_files', ['id_files' => $file->id_files]);

        $this->delete(route('admin.pages.files.destroy', ['page' => $page, 'file' => $file]))->assertRedirect()->assertSessionHas('success');
        $this->assertDatabaseMissing('tb_files', ['id_files' => $file->id_files]);
        Storage::disk('media')->assertExists('dokumen/sk.pdf');
        $this->assertDatabaseHas('activity_records', ['model_name' => 'files', 'model_id' => $file->id_files]);
    }
}
