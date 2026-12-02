<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Media;

use App\Models\Album;
use App\Models\GalleryItem;
use App\Services\InnovationService;
use App\Services\QuickLinkService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Admin\Content\Concerns\FakesMediaDisk;
use Tests\TestCase;

/** Inovasi Satker & Aplikasi Layanan: dikelola di admin, disimpan di album khusus tb_media, tampil di beranda. */
class HomeCardsTest extends TestCase
{
    use FakesMediaDisk;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
    }

    public function test_innovation_index_seeds_defaults_and_album_is_hidden_from_gallery(): void
    {
        $this->actingAsAdmin();

        $this->get('/admin/innovations')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('admin/media/innovations/index')->has('innovations', count(config('pngs.innovations'))));

        $album = Album::query()->where('position', InnovationService::ALBUM_POSITION)->firstOrFail();
        $this->get('/admin/albums')->assertInertia(fn (Assert $page) => $page->where('albums.data', fn ($albums) => collect($albums)->doesntContain('id', $album->id)));
    }

    public function test_admin_can_create_update_and_delete_innovation_with_image(): void
    {
        $disk = $this->fakeMedia();
        $this->actingAsAdmin();

        $this->post('/admin/innovations', [
            'title' => 'SIGAP',
            'description' => 'Layanan cepat',
            'link' => 'https://contoh.go.id/sigap',
            'image' => UploadedFile::fake()->image('sigap.png', 1200, 675),
        ])->assertRedirect()->assertSessionHasNoErrors();

        $item = GalleryItem::query()->where('title', 'SIGAP')->firstOrFail();
        $this->assertTrue($disk->exists('galeri/'.$item->image));

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.innovations.0.label', 'SIGAP')->where('site.innovations.0.url', 'https://contoh.go.id/sigap'));

        $this->post("/admin/innovations/{$item->id_media}", ['title' => 'SIGAP 2', 'link' => 'https://contoh.go.id', 'remove_image' => true])->assertSessionHasNoErrors();
        $this->assertNull($item->fresh()->image);

        $this->delete("/admin/innovations/{$item->id_media}")->assertRedirect();
        $this->assertNull($item->fresh());
    }

    public function test_innovation_link_must_be_http_url(): void
    {
        $this->actingAsAdmin();

        $this->post('/admin/innovations', ['title' => 'X', 'link' => 'javascript:alert(1)'])->assertSessionHasErrors('link');
    }

    public function test_quick_links_seed_defaults_and_can_be_managed(): void
    {
        $this->actingAsAdmin();

        $this->get('/admin/quick-links')->assertOk()->assertInertia(fn (Assert $page) => $page->has('links', count(config('pngs.quick_links'))));

        $this->post('/admin/quick-links', ['title' => 'e-Pustaka', 'icon' => 'fa-solid fa-book', 'link' => 'https://pustaka.example', 'sort' => 0])->assertSessionHasNoErrors();

        // Urutan 0 = paling depan di hero.
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('site.quickLinks.0.label', 'e-Pustaka')->where('site.quickLinks.0.icon', 'fa-solid fa-book'));

        $item = GalleryItem::query()->where('title', 'e-Pustaka')->firstOrFail();
        $this->assertTrue(Album::query()->whereKey($item->group)->where('position', QuickLinkService::ALBUM_POSITION)->exists());

        $this->put("/admin/quick-links/{$item->id_media}", ['title' => 'e-Pustaka', 'icon' => 'bad" onclick="x', 'link' => 'https://pustaka.example', 'sort' => 1])
            ->assertSessionHasErrors('icon');
    }

    public function test_regular_gallery_item_cannot_be_edited_through_innovation_routes(): void
    {
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Kegiatan', 'status' => 1]);
        $photo = GalleryItem::query()->create(['group' => $album->id, 'title' => 'Foto', 'image' => 'a.jpg']);

        $this->delete("/admin/innovations/{$photo->id_media}")->assertNotFound();
        $this->assertNotNull($photo->fresh());
    }
}
