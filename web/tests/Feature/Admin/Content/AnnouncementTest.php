<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Content;

use App\Models\Post;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Admin\Content\Concerns\FakesMediaDisk;
use Tests\TestCase;

class AnnouncementTest extends TestCase
{
    use FakesMediaDisk;

    private function makeAnnouncement(array $attributes = []): Post
    {
        return Post::query()->create([
            'title' => 'Lelang Barang Rampasan',
            'title_slug' => 'lelang-barang-rampasan',
            'deskripsi' => '<p>Isi pengumuman</p>',
            'kategori' => 5,
            'status' => 1,
            'date_post' => '2026-10-01 00:00:00',
            ...$attributes,
        ]);
    }

    public function test_index_lists_announcements_including_legacy_without_category(): void
    {
        $this->actingAsAdmin();
        $this->makeAnnouncement();
        $this->makeAnnouncement(['title' => 'Pengumuman Lama', 'title_slug' => 'pengumuman-lama', 'kategori' => null]);
        Post::query()->create(['title' => 'Berita Biasa', 'title_slug' => 'berita-biasa', 'kategori' => 2, 'status' => 1, 'date_post' => now()]);

        $this->get(route('admin.announcements.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/content/announcements/index')
                ->has('announcements.data', 2)
                ->where('counts.all', 2)
                ->where('counts.5', 1)
                ->where('counts.none', 1));

        $this->get(route('admin.announcements.index', ['category' => 'none']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('announcements.data', 1)
                ->where('announcements.data.0.title', 'Pengumuman Lama')
                ->where('announcements.data.0.categoryLabel', 'Tanpa kategori'));

        $this->get(route('admin.announcements.index', ['category' => 5, 'q' => 'Rampasan']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('announcements.data', 1)->where('announcements.data.0.category', 5));
    }

    public function test_show_returns_json_with_attachment_and_public_url(): void
    {
        $this->actingAsAdmin();
        $announcement = $this->makeAnnouncement(['image' => 'pengumuman-lelang.pdf']);

        $this->getJson(route('admin.announcements.show', $announcement))
            ->assertOk()
            ->assertJsonPath('data.attachment', 'pengumuman-lelang.pdf')
            ->assertJsonPath('data.attachmentExtension', 'pdf')
            ->assertJsonPath('data.attachmentIsImage', false)
            ->assertJsonPath('data.attachmentUrl', rtrim((string) config('pngs.media_url'), '/').'/publikasi/pengumuman-lelang.pdf')
            ->assertJsonPath('data.publicUrl', route('announcements.show', ['slug' => 'lelang-barang-rampasan', 'id' => $announcement->id_post]));
    }

    public function test_news_is_not_reachable_through_announcement_routes(): void
    {
        $this->actingAsAdmin();
        $news = $this->makeAnnouncement(['kategori' => 2]);

        $this->getJson(route('admin.announcements.show', $news))->assertNotFound();
        $this->patch(route('admin.announcements.status', $news))->assertNotFound();
    }

    public function test_store_uploads_attachment_with_original_name(): void
    {
        $this->fakeMedia();
        $user = $this->actingAsAdmin();

        $this->post(route('admin.announcements.store'), [
            'title' => 'Panggilan Sidang Perkara 27/Pdt.G/2026',
            'kategori' => 9,
            'date_post' => '2026-10-20',
            'status' => '1',
            'deskripsi' => '<p>Isi panggilan.</p>',
            'attachment' => UploadedFile::fake()->create('Surat Panggilan.pdf', 300, 'application/pdf'),
        ])->assertRedirect(route('admin.announcements.index'));

        $announcement = Post::query()->where('kategori', 9)->firstOrFail();
        $this->assertSame('panggilan-sidang-perkara-27pdtg2026', $announcement->title_slug);
        $this->assertSame($user->id_user, $announcement->author);
        $this->assertMatchesRegularExpression('/^surat-panggilan-[a-z0-9]{6}\.pdf$/', (string) $announcement->image);
        Storage::disk('media')->assertExists('publikasi/'.$announcement->image);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'pengumuman', 'model_id' => $announcement->id_post]);
    }

    public function test_store_validates_category_and_attachment(): void
    {
        $this->fakeMedia();
        $this->actingAsAdmin();

        $this->post(route('admin.announcements.store'), [
            'title' => 'Tidak valid',
            'kategori' => 2,
            'date_post' => '2026-10-20',
            'status' => '1',
            'deskripsi' => '',
            'attachment' => UploadedFile::fake()->create('virus.exe', 10, 'application/x-msdownload'),
        ])->assertSessionHasErrors(['kategori', 'deskripsi', 'attachment']);

        $this->post(route('admin.announcements.store'), [
            'title' => 'Lampiran besar',
            'kategori' => 8,
            'date_post' => '2026-10-20',
            'status' => '1',
            'deskripsi' => '<p>Isi</p>',
            'attachment' => UploadedFile::fake()->create('besar.pdf', 11000, 'application/pdf'),
        ])->assertSessionHasErrors(['attachment' => 'Lampiran maksimal 10 MB.']);

        $this->assertDatabaseMissing('tb_post', ['title' => 'Tidak valid']);
    }

    public function test_webp_attachment_and_non_latin_content_are_stored(): void
    {
        $this->fakeMedia();
        $this->actingAsAdmin();

        $this->post(route('admin.announcements.store'), [
            'title' => 'Pengumuman Gambar',
            'kategori' => 8,
            'date_post' => '2026-10-20',
            'status' => '0',
            'deskripsi' => '<p>Perhatian ⚠️</p>',
            'attachment' => UploadedFile::fake()->create('Poster Lelang.webp', 80, 'image/webp'),
        ])->assertRedirect(route('admin.announcements.index'));

        $announcement = Post::query()->where('title', 'Pengumuman Gambar')->firstOrFail();
        $this->assertStringEndsWith('.webp', (string) $announcement->image);
        $this->assertSame('<p>Perhatian &#x26A0;&#xFE0F;</p>', $announcement->deskripsi);
        Storage::disk('media')->assertExists('publikasi/'.$announcement->image);
    }

    public function test_search_with_emoji_and_out_of_range_date_are_handled(): void
    {
        $this->actingAsAdmin();
        $this->makeAnnouncement();

        $this->get(route('admin.announcements.index', ['q' => 'Lelang 📢', 'category' => 5]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('announcements.data', 1));

        $this->post(route('admin.announcements.store'), [
            'title' => 'Tanggal salah',
            'kategori' => 8,
            'date_post' => '2101-01-01',
            'status' => '0',
            'deskripsi' => '<p>Isi</p>',
        ])->assertSessionHasErrors(['date_post' => 'Tanggal tayang paling akhir 31 Desember 2100.']);
    }

    public function test_delete_on_last_page_clamps_page_number(): void
    {
        $this->actingAsAdmin();
        for ($i = 1; $i <= 16; $i++) {
            $this->makeAnnouncement(['title' => "Lelang {$i}", 'title_slug' => "lelang-{$i}", 'date_post' => sprintf('2026-01-%02d', $i)]);
        }
        $oldest = Post::query()->where('title_slug', 'lelang-1')->firstOrFail();

        $this->from(route('admin.announcements.index', ['category' => 5, 'page' => 2]))
            ->delete(route('admin.announcements.destroy', $oldest))
            ->assertRedirect(route('admin.announcements.index', ['category' => 5, 'page' => 1]));
    }

    public function test_update_legacy_without_category_requires_category_then_saves(): void
    {
        $this->actingAsAdmin();
        $announcement = $this->makeAnnouncement(['kategori' => null, 'image' => 'lama.pdf']);
        $payload = [
            'title' => 'Pengumuman Diperbarui',
            'date_post' => '2026-10-02',
            'status' => '0',
            'deskripsi' => '<p>Isi baru</p>',
        ];

        $this->put(route('admin.announcements.update', $announcement), $payload)->assertSessionHasErrors('kategori');

        $this->put(route('admin.announcements.update', $announcement), [...$payload, 'kategori' => 8])
            ->assertRedirect(route('admin.announcements.index'));

        $announcement->refresh();
        $this->assertSame(8, $announcement->kategori);
        $this->assertSame(0, $announcement->status);
        $this->assertSame('lama.pdf', $announcement->image);
        $this->assertSame('lelang-barang-rampasan', $announcement->title_slug);
    }

    public function test_toggle_status_and_destroy(): void
    {
        $this->actingAsAdmin();
        $announcement = $this->makeAnnouncement(['status' => 0]);

        $this->patch(route('admin.announcements.status', $announcement))->assertRedirect();
        $this->assertSame(1, $announcement->refresh()->status);

        $this->delete(route('admin.announcements.destroy', $announcement))->assertRedirect()->assertSessionHas('success');
        $this->assertDatabaseMissing('tb_post', ['id_post' => $announcement->id_post]);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'pengumuman', 'model_id' => $announcement->id_post]);
    }
}
