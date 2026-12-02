<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Content;

use App\Models\Post;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Admin\Content\Concerns\FakesMediaDisk;
use Tests\TestCase;

class PostTest extends TestCase
{
    use FakesMediaDisk;

    private function makePost(array $attributes = []): Post
    {
        return Post::query()->create([
            'title' => 'Sidang Keliling Lampung Tengah',
            'title_slug' => 'sidang-keliling-lampung-tengah',
            'deskripsi' => '<p>Isi berita</p>',
            'kategori' => 2,
            'status' => 1,
            'date_post' => '2026-10-01 00:00:00',
            ...$attributes,
        ]);
    }

    public function test_index_lists_only_news_with_category_filter_and_counts(): void
    {
        $this->actingAsAdmin();
        $this->makePost();
        $this->makePost(['title' => 'Artikel Hukum Acara', 'title_slug' => 'artikel-hukum-acara', 'kategori' => 1]);
        $this->makePost(['title' => 'Pengumuman Lelang', 'title_slug' => 'pengumuman-lelang', 'kategori' => 5]);

        $this->get(route('admin.posts.index', ['category' => 1]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/content/posts/index')
                ->has('posts.data', 1)
                ->where('posts.data.0.title', 'Artikel Hukum Acara')
                ->where('posts.data.0.categoryLabel', 'Artikel')
                ->missing('posts.data.0.content')
                ->where('counts.all', 2)
                ->where('counts.1', 1)
                ->where('counts.2', 1));
    }

    public function test_index_searches_and_filters_status(): void
    {
        $this->actingAsAdmin();
        $this->makePost(['title' => 'Berita Terbit', 'title_slug' => 'berita-terbit']);
        $this->makePost(['title' => 'Berita Draf', 'title_slug' => 'berita-draf', 'status' => 0, 'deskripsi' => '<p>kata kunci rahasia</p>']);

        $this->get(route('admin.posts.index', ['q' => 'rahasia', 'status' => 0]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('posts.data', 1)->where('posts.data.0.title', 'Berita Draf'));
    }

    public function test_show_returns_json_for_view_modal(): void
    {
        $user = $this->actingAsAdmin(['full_name' => 'Operator Humas']);
        $post = $this->makePost(['author' => $user->id_user, 'deskripsi_seo' => 'Ringkasan']);

        $this->getJson(route('admin.posts.show', $post))
            ->assertOk()
            ->assertJsonPath('data.title', 'Sidang Keliling Lampung Tengah')
            ->assertJsonPath('data.content', '<p>Isi berita</p>')
            ->assertJsonPath('data.contentHtml', '<p>Isi berita</p>')
            ->assertJsonPath('data.seoDescription', 'Ringkasan')
            ->assertJsonPath('data.author', 'Operator Humas')
            ->assertJsonPath('data.publicUrl', route('news.show', ['slug' => 'sidang-keliling-lampung-tengah', 'id' => $post->id_post]));
    }

    public function test_announcement_is_not_reachable_through_post_routes(): void
    {
        $this->actingAsAdmin();
        $announcement = $this->makePost(['kategori' => 8]);

        $this->getJson(route('admin.posts.show', $announcement))->assertNotFound();
        $this->get(route('admin.posts.edit', $announcement))->assertNotFound();
        $this->delete(route('admin.posts.destroy', $announcement))->assertNotFound();
    }

    public function test_store_uploads_image_and_sets_slug_author_and_dates(): void
    {
        $this->fakeMedia();
        $user = $this->actingAsAdmin();

        $this->post(route('admin.posts.store'), [
            'title' => 'Penyerahan Sertifikat Akreditasi',
            'kategori' => 2,
            'date_post' => '2026-10-20',
            'status' => '1',
            'deskripsi_seo' => 'Ringkasan singkat',
            'deskripsi' => '<p>Isi lengkap berita.</p>',
            'image' => UploadedFile::fake()->create('foto kegiatan.jpg', 300, 'image/jpeg'),
        ])->assertRedirect(route('admin.posts.index'))->assertSessionHas('success');

        $post = Post::query()->where('title', 'Penyerahan Sertifikat Akreditasi')->firstOrFail();
        $this->assertSame('penyerahan-sertifikat-akreditasi', $post->title_slug);
        $this->assertSame(1, $post->status);
        $this->assertSame(0, $post->hits);
        $this->assertSame($user->id_user, $post->author);
        $this->assertSame('2026-10-20', $post->date_post?->toDateString());
        $this->assertNotNull($post->last_update);
        $this->assertStringEndsWith('.jpg', (string) $post->image);
        Storage::disk('media')->assertExists('terkini/'.$post->image);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'post', 'model_id' => $post->id_post]);
    }

    public function test_store_generates_unique_slug(): void
    {
        $this->actingAsAdmin();
        $this->makePost(['title' => 'Judul Sama', 'title_slug' => 'judul-sama']);

        $this->post(route('admin.posts.store'), [
            'title' => 'Judul Sama',
            'kategori' => 1,
            'date_post' => '2026-10-20',
            'status' => '0',
            'deskripsi' => '<p>Isi</p>',
        ])->assertRedirect(route('admin.posts.index'));

        $this->assertDatabaseHas('tb_post', ['title_slug' => 'judul-sama-2', 'kategori' => 1, 'status' => 0]);
    }

    public function test_store_validates_input(): void
    {
        $this->fakeMedia();
        $this->actingAsAdmin();

        $this->post(route('admin.posts.store'), [
            'title' => '',
            'kategori' => 8,
            'date_post' => 'bukan-tanggal',
            'status' => 'x',
            'deskripsi_seo' => str_repeat('a', 201),
            'deskripsi' => '<p><br></p>',
            'image' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
        ])->assertSessionHasErrors(['title', 'kategori', 'date_post', 'status', 'deskripsi_seo', 'deskripsi', 'image']);

        $this->post(route('admin.posts.store'), [
            'title' => 'Gambar terlalu besar',
            'kategori' => 2,
            'date_post' => '2026-10-20',
            'status' => '1',
            'deskripsi' => '<p>Isi</p>',
            'image' => UploadedFile::fake()->create('besar.jpg', 5000, 'image/jpeg'),
        ])->assertSessionHasErrors(['image' => 'Gambar utama maksimal 4 MB.']);

        $this->assertDatabaseMissing('tb_post', ['title' => 'Gambar terlalu besar']);
    }

    public function test_characters_outside_legacy_charset_are_handled(): void
    {
        $this->actingAsAdmin();
        $payload = [
            'title' => 'Peresmian Gedung — “PTSP” Baru',
            'kategori' => 2,
            'date_post' => '2026-10-20',
            'status' => '1',
            'deskripsi' => '<p>Selamat 🎉 بسم الله €</p>',
        ];

        $this->post(route('admin.posts.store'), [...$payload, 'title' => 'Judul 🎉', 'deskripsi_seo' => 'Ringkasan سلام'])
            ->assertSessionHasErrors(['title', 'deskripsi_seo']);
        $this->assertStringContainsString('tidak didukung', (string) session('errors')->first('title'));

        $this->post(route('admin.posts.store'), $payload)->assertRedirect(route('admin.posts.index'));

        // Isi HTML tidak ditolak: karakter di luar latin1 disimpan sebagai entitas (LegacyText::encodeForColumn).
        $post = Post::query()->where('title', 'Peresmian Gedung — “PTSP” Baru')->firstOrFail();
        $this->assertSame('<p>Selamat &#x1F389; &#x628;&#x633;&#x645; &#x627;&#x644;&#x644;&#x647; €</p>', $post->deskripsi);
    }

    public function test_search_with_emoji_or_non_latin_text_does_not_fail(): void
    {
        $this->actingAsAdmin();
        $this->makePost(['title' => 'Sidang Keliling Lampung Tengah']);

        $this->get(route('admin.posts.index', ['q' => 'Sidang 🎉']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('posts.data', 1));

        $this->get(route('admin.posts.index', ['q' => 'محكمة']))->assertOk();
        $this->get(route('admin.posts.index', ['q' => ['larik'], 'status' => ['x']]))->assertOk();
    }

    public function test_publish_date_must_be_a_real_date_in_range(): void
    {
        $this->actingAsAdmin();
        $payload = ['title' => 'Uji tanggal', 'kategori' => 2, 'status' => '0', 'deskripsi' => '<p>Isi</p>'];

        foreach (['20260-10-20', '1999-12-31', '2101-01-01', '20-10-2026', '2026-02-30'] as $date) {
            $this->post(route('admin.posts.store'), [...$payload, 'date_post' => $date])->assertSessionHasErrors('date_post');
        }
        $this->post(route('admin.posts.store'), [...$payload, 'date_post' => '1999-12-31'])
            ->assertSessionHasErrors(['date_post' => 'Tanggal tayang paling awal 1 Januari 2000.']);
        $this->assertDatabaseMissing('tb_post', ['title' => 'Uji tanggal']);

        $this->post(route('admin.posts.store'), [...$payload, 'date_post' => '2000-01-01'])->assertRedirect(route('admin.posts.index'));
        $this->assertSame('2000-01-01', Post::query()->where('title', 'Uji tanggal')->value('date_post')?->toDateString());
    }

    public function test_resource_exposes_calendar_date_without_timezone(): void
    {
        $this->actingAsAdmin();
        $post = $this->makePost(['date_post' => '2026-10-01 00:00:00']);

        $this->getJson(route('admin.posts.show', $post))->assertOk()->assertJsonPath('data.datePostDate', '2026-10-01');
        $this->get(route('admin.posts.edit', $post))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/content/posts/form')->where('post.datePostDate', '2026-10-01'));
    }

    public function test_delete_on_last_page_returns_to_previous_existing_page_with_filters(): void
    {
        $this->actingAsAdmin();
        for ($i = 1; $i <= 16; $i++) {
            $this->makePost(['title' => "Berita Paginasi {$i}", 'title_slug' => "berita-paginasi-{$i}", 'date_post' => sprintf('2026-01-%02d', $i)]);
        }
        // Urutan date_post desc: baris ke-16 (halaman 2) adalah tanggal paling lama.
        $oldest = Post::query()->where('title_slug', 'berita-paginasi-1')->firstOrFail();
        $from = route('admin.posts.index', ['q' => 'Paginasi', 'page' => 2]);

        $this->from($from)
            ->delete(route('admin.posts.destroy', $oldest))
            ->assertRedirect(route('admin.posts.index', ['q' => 'Paginasi', 'page' => 1]));

        // Halaman masih ada → tetap di halaman yang sama.
        $another = Post::query()->where('title_slug', 'berita-paginasi-2')->firstOrFail();
        $this->from(route('admin.posts.index', ['q' => 'Paginasi', 'page' => 1]))
            ->delete(route('admin.posts.destroy', $another))
            ->assertRedirect(route('admin.posts.index', ['q' => 'Paginasi', 'page' => 1]));

        // Bukan dari daftar → kembali ke halaman asal.
        $third = Post::query()->where('title_slug', 'berita-paginasi-3')->firstOrFail();
        $this->from(route('admin.dashboard'))
            ->delete(route('admin.posts.destroy', $third))
            ->assertRedirect(route('admin.dashboard'));
    }

    public function test_gif_image_is_accepted_like_media_allowlist(): void
    {
        $this->fakeMedia();
        $this->actingAsAdmin();

        $this->post(route('admin.posts.store'), [
            'title' => 'Berita dengan GIF',
            'kategori' => 2,
            'date_post' => '2026-10-20',
            'status' => '0',
            'deskripsi' => '<p>Isi</p>',
            'image' => UploadedFile::fake()->create('animasi.gif', 50, 'image/gif'),
        ])->assertRedirect(route('admin.posts.index'));

        $image = (string) Post::query()->where('title', 'Berita dengan GIF')->value('image');
        $this->assertStringEndsWith('.gif', $image);
        Storage::disk('media')->assertExists('terkini/'.$image);
    }

    public function test_update_keeps_slug_and_old_image_file(): void
    {
        $this->fakeMedia();
        Storage::disk('media')->put('terkini/lama.jpg', 'gambar lama');
        $user = $this->actingAsAdmin();
        $post = $this->makePost(['image' => 'lama.jpg', 'hits' => 25, 'date_post' => '2026-10-01 08:30:00']);

        $this->post(route('admin.posts.update', $post), [
            '_method' => 'put',
            'title' => 'Judul Baru Setelah Revisi',
            'kategori' => 1,
            'date_post' => '2026-10-01',
            'status' => '0',
            'deskripsi' => '<p>Isi baru</p>',
            'image' => UploadedFile::fake()->create('baru.png', 120, 'image/png'),
        ])->assertRedirect(route('admin.posts.index'));

        $post->refresh();
        $this->assertSame('Judul Baru Setelah Revisi', $post->title);
        $this->assertSame('sidang-keliling-lampung-tengah', $post->title_slug);
        $this->assertSame(1, $post->kategori);
        $this->assertSame(0, $post->status);
        $this->assertSame(25, $post->hits);
        $this->assertSame($user->id_user, $post->author);
        $this->assertSame('2026-10-01 08:30:00', $post->date_post?->format('Y-m-d H:i:s'));
        $this->assertNotSame('lama.jpg', $post->image);
        Storage::disk('media')->assertExists('terkini/'.$post->image);
        Storage::disk('media')->assertExists('terkini/lama.jpg');
    }

    public function test_update_without_image_keeps_existing_image(): void
    {
        $this->actingAsAdmin();
        $post = $this->makePost(['image' => 'lama.jpg', 'title_slug' => '']);

        $this->put(route('admin.posts.update', $post), [
            'title' => 'Slug Kosong Diisi',
            'kategori' => 2,
            'date_post' => '2026-10-05',
            'status' => '1',
            'deskripsi' => '<p>Isi</p>',
        ])->assertRedirect(route('admin.posts.index'));

        $post->refresh();
        $this->assertSame('lama.jpg', $post->image);
        $this->assertSame('slug-kosong-diisi', $post->title_slug);
        $this->assertSame('2026-10-05', $post->date_post?->toDateString());
    }

    public function test_toggle_status_flips_publish_state(): void
    {
        $this->actingAsAdmin();
        $post = $this->makePost(['status' => 1]);

        $this->patch(route('admin.posts.status', $post))->assertRedirect()->assertSessionHas('success');
        $this->assertSame(0, $post->refresh()->status);

        $this->patch(route('admin.posts.status', $post))->assertRedirect();
        $this->assertSame(1, $post->refresh()->status);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'post', 'model_id' => $post->id_post]);
    }

    public function test_destroy_deletes_row_but_keeps_image_file(): void
    {
        $this->fakeMedia();
        Storage::disk('media')->put('terkini/arsip.jpg', 'gambar');
        $this->actingAsAdmin();
        $post = $this->makePost(['image' => 'arsip.jpg']);

        $this->delete(route('admin.posts.destroy', $post))->assertRedirect()->assertSessionHas('success');

        $this->assertDatabaseMissing('tb_post', ['id_post' => $post->id_post]);
        Storage::disk('media')->assertExists('terkini/arsip.jpg');
        $this->assertDatabaseHas('activity_records', ['model_name' => 'post', 'model_id' => $post->id_post]);
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('admin.posts.index'))->assertRedirect();
        $this->assertGuest();
    }
}
