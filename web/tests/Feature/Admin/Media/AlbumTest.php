<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Media;

use App\Models\Album;
use App\Models\GalleryItem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Admin\Media\Concerns\FakesMediaDisk;
use Tests\TestCase;

class AlbumTest extends TestCase
{
    use FakesMediaDisk;

    public function test_index_filters_by_status_and_search(): void
    {
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Kegiatan Apel Uji', 'status' => 1]);
        Album::query()->create(['nama' => 'Kegiatan Apel Tersembunyi', 'status' => 0]);
        $this->photo($album, 'lama.jpg');
        $this->photo($album, 'baru.jpg');

        $this->get(route('admin.albums.index', ['q' => 'Kegiatan Apel', 'status' => '1']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/media/albums/index')
                ->has('albums.data', 1)
                ->where('albums.data.0.name', 'Kegiatan Apel Uji')
                ->where('albums.data.0.itemsCount', 2)
                ->where('albums.data.0.coverUrl', config('pngs.media_url').'/galeri/baru.jpg'));
    }

    public function test_show_returns_json_with_photo_preview(): void
    {
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Brosur', 'status' => 1, 'position' => 'sidebar', 'effect' => 'slider1']);
        foreach (range(1, 10) as $i) {
            $this->photo($album, "brosur-{$i}.jpg");
        }

        $this->getJson(route('admin.albums.show', $album))
            ->assertOk()
            ->assertJsonPath('data.name', 'Brosur')
            ->assertJsonPath('data.positionLabel', 'Sidebar')
            ->assertJsonPath('data.effectLabel', 'Slider 1')
            ->assertJsonPath('data.itemsCount', 10)
            ->assertJsonCount(8, 'data.items');
    }

    public function test_store_validates_and_redirects_to_edit_for_uploading(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.albums.store'), ['nama' => '', 'status' => 'x', 'position' => 'atas', 'effect' => 'zoom', 'sort' => 200])
            ->assertSessionHasErrors(['nama', 'status', 'position', 'effect', 'sort']);

        $response = $this->post(route('admin.albums.store'), ['nama' => 'Album Baru', 'status' => true, 'position' => 'home_1', 'effect' => '0', 'sort' => '']);

        $album = Album::query()->where('nama', 'Album Baru')->firstOrFail();
        $response->assertRedirect(route('admin.albums.edit', $album));
        $this->assertSame(1, $album->status);
        $this->assertSame('home_1', $album->position);
        $this->assertSame(0, $album->sort);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'album', 'model_id' => $album->id]);
    }

    public function test_edit_includes_photos_and_update_saves(): void
    {
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Lama', 'status' => 1]);
        $this->photo($album, 'satu.jpg');

        $this->get(route('admin.albums.edit', $album))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/media/albums/form')->where('album.name', 'Lama')->has('items', 1));

        $this->put(route('admin.albums.update', $album), ['nama' => 'Baru', 'status' => false, 'position' => 'popup', 'effect' => 'slider2', 'sort' => 4])
            ->assertRedirect(route('admin.albums.index'));

        $album->refresh();
        $this->assertSame('Baru', $album->nama);
        $this->assertSame(0, $album->status);
        $this->assertSame('popup', $album->position);
        $this->assertSame('slider2', $album->effect);
        $this->assertSame(4, $album->sort);
    }

    public function test_destroy_removes_album_and_its_photo_rows_but_keeps_files(): void
    {
        $this->fakeMediaDisk();
        Storage::disk('media')->put('galeri/arsip.jpg', 'foto');
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Dihapus', 'status' => 1]);
        $photo = $this->photo($album, 'arsip.jpg');
        $other = Album::query()->create(['nama' => 'Tetap', 'status' => 1]);
        $otherPhoto = $this->photo($other, 'tetap.jpg');

        $this->delete(route('admin.albums.destroy', $album))->assertRedirect();

        $this->assertDatabaseMissing('group', ['id' => $album->id]);
        $this->assertDatabaseMissing('tb_media', ['id_media' => $photo->id_media]);
        $this->assertDatabaseHas('tb_media', ['id_media' => $otherPhoto->id_media]);
        Storage::disk('media')->assertExists('galeri/arsip.jpg');
    }

    public function test_upload_many_photos_at_once(): void
    {
        $this->fakeMediaDisk();
        $admin = $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Apel Pagi', 'status' => 1]);

        $this->from(route('admin.albums.edit', $album))
            ->post(route('admin.albums.items.store', $album), [
                'images' => [
                    UploadedFile::fake()->create('apel_pagi-1.jpg', 300, 'image/jpeg'),
                    UploadedFile::fake()->create('apel pagi 2.png', 300, 'image/png'),
                    UploadedFile::fake()->create('apel-pagi-3.webp', 300, 'image/webp'),
                ],
            ])
            ->assertRedirect(route('admin.albums.edit', $album))
            ->assertSessionHasNoErrors();

        $items = GalleryItem::query()->where('group', $album->id)->orderBy('id_media')->get();
        $this->assertCount(3, $items);
        $this->assertSame(['apel pagi 1', 'apel pagi 2', 'apel pagi 3'], $items->pluck('title')->all());
        foreach ($items as $item) {
            $this->assertSame((int) $admin->getAuthIdentifier(), $item->author);
            $this->assertNotNull($item->date_upload);
            $this->assertStringStartsWith('apel-pagi-', (string) $item->image);
            $this->assertLessThanOrEqual(100, strlen((string) $item->image));
            Storage::disk('media')->assertExists('galeri/'.$item->image);
        }
        $this->assertSame(3, \App\Models\ActivityRecord::query()->where('model_name', 'media')->whereIn('model_id', $items->pluck('id_media'))->count());
    }

    public function test_upload_validates_files(): void
    {
        $this->fakeMediaDisk();
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Validasi', 'status' => 1]);

        $this->post(route('admin.albums.items.store', $album), [])->assertSessionHasErrors(['images']);
        $this->post(route('admin.albums.items.store', $album), [
            'images' => [
                UploadedFile::fake()->create('foto.jpg', 100, 'image/jpeg'),
                UploadedFile::fake()->create('berkas.pdf', 100, 'application/pdf'),
                UploadedFile::fake()->create('besar.jpg', 9000, 'image/jpeg'),
            ],
        ])->assertSessionHasErrors(['images.1', 'images.2']);

        $this->assertSame(0, GalleryItem::query()->where('group', $album->id)->count());
    }

    public function test_update_caption_and_destroy_photo(): void
    {
        $this->fakeMediaDisk();
        Storage::disk('media')->put('galeri/foto.jpg', 'foto');
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Keterangan', 'status' => 1]);
        $item = $this->photo($album, 'foto.jpg');

        $this->put(route('admin.albums.items.update', [$album, $item]), [
            'title' => 'Apel pagi',
            'description' => 'Apel pagi seluruh pegawai.',
            'link' => 'https://pn-gunungsugih.go.id',
        ])->assertSessionHasNoErrors();

        $item->refresh();
        $this->assertSame('Apel pagi', $item->title);
        $this->assertSame('Apel pagi seluruh pegawai.', $item->description);

        $this->put(route('admin.albums.items.update', [$album, $item]), ['description' => str_repeat('a', 161)])
            ->assertSessionHasErrors(['description']);

        $this->delete(route('admin.albums.items.destroy', [$album, $item]))->assertRedirect();
        $this->assertDatabaseMissing('tb_media', ['id_media' => $item->id_media]);
        Storage::disk('media')->assertExists('galeri/foto.jpg');
    }

    public function test_photo_routes_are_scoped_to_their_album(): void
    {
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Album A', 'status' => 1]);
        $other = Album::query()->create(['nama' => 'Album B', 'status' => 1]);
        $item = $this->photo($other, 'milik-b.jpg');

        $this->put(route('admin.albums.items.update', [$album, $item]), ['title' => 'Salah album'])->assertNotFound();
        $this->delete(route('admin.albums.items.destroy', [$album, $item]))->assertNotFound();
        $this->assertDatabaseHas('tb_media', ['id_media' => $item->id_media]);
    }

    public function test_album_name_with_emoji_gets_validation_error_and_emoji_search_works(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.albums.store'), ['nama' => 'Kegiatan 📸', 'status' => true, 'position' => '0', 'effect' => '0'])
            ->assertRedirect()
            ->assertSessionHasErrors(['nama']);

        Album::query()->create(['nama' => 'Kegiatan Pencarian Emoji', 'status' => 1]);
        $this->get(route('admin.albums.index', ['q' => '📸 Kegiatan Pencarian']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('albums.data.0.name', 'Kegiatan Pencarian Emoji'));
    }

    public function test_upload_title_from_non_latin_file_name_is_transliterated(): void
    {
        $this->fakeMediaDisk();
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Nama File Unik', 'status' => 1]);

        $this->post(route('admin.albums.items.store', $album), [
            'images' => [UploadedFile::fake()->create('Apel 😀 Śląsk 法院.jpg', 100, 'image/jpeg')],
        ])->assertSessionHasNoErrors();

        $item = GalleryItem::query()->where('group', $album->id)->firstOrFail();
        $this->assertSame('Apel Slask', $item->title);
    }

    public function test_caption_rejects_unsupported_text_and_normalizes_link(): void
    {
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Tautan Foto', 'status' => 1]);
        $item = $this->photo($album, 'tautan.jpg');

        $this->put(route('admin.albums.items.update', [$album, $item]), ['title' => 'Apel 😀', 'link' => 'page/5ef059'])
            ->assertSessionHasErrors(['title', 'link']);

        $this->put(route('admin.albums.items.update', [$album, $item]), ['title' => 'Apel pagi', 'link' => 'www.lapor.go.id'])
            ->assertSessionHasNoErrors();
        $this->assertSame('https://www.lapor.go.id', $item->refresh()->link);
    }

    public function test_destroy_album_flushes_site_cache(): void
    {
        $this->actingAsAdmin();
        $album = Album::query()->create(['nama' => 'Cache Album', 'status' => 1]);
        $this->photo($album, 'cache.jpg');
        Cache::put('site:home', 'galeri-lama');

        $this->delete(route('admin.albums.destroy', $album))->assertRedirect();

        $this->assertFalse(Cache::has('site:home'));
    }

    private function photo(Album $album, string $image): GalleryItem
    {
        return GalleryItem::query()->create(['group' => $album->id, 'title' => '-', 'image' => $image, 'date_upload' => now()]);
    }
}
