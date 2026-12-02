<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Models\Post;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NewsTest extends TestCase
{
    use SiteTestHelpers;

    public function test_index_lists_only_published_news_with_filters(): void
    {
        $this->makePost(['title' => 'Sosialisasi Prodeo']);
        $this->makePost(['title' => 'Artikel Hukum Acara', 'kategori' => 1]);
        $this->makePost(['title' => 'Draf Rahasia', 'status' => 0]);
        $this->makePost(['title' => 'Pengumuman Bukan Berita', 'kategori' => 8]);

        $this->get('/berita')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/news/index')
                ->has('posts.data', 2)
                ->where('total', 2)
                ->has('posts.meta'));

        $this->get('/berita?kategori=1')
            ->assertInertia(fn (Assert $page) => $page->has('posts.data', 1)->where('posts.data.0.title', 'Artikel Hukum Acara'));

        $this->get('/berita?q=prodeo')
            ->assertInertia(fn (Assert $page) => $page->has('posts.data', 1)->where('posts.data.0.title', 'Sosialisasi Prodeo'));
    }

    public function test_show_by_slug_and_id_counts_view_once_per_session(): void
    {
        $post = $this->makePost(['title' => 'Apel Pagi Bersama', 'hits' => 10]);
        $related = $this->makePost(['title' => 'Berita Terkait Lain']);

        $this->get('/berita/detail/apel-pagi-bersama/'.$post->id_post)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/news/show')
                ->where('post.title', 'Apel Pagi Bersama')
                ->where('post.hits', 11)
                ->where('related.0.id', $related->id_post));

        // Muat ulang pada sesi yang sama tidak menambah hitungan.
        $this->get('/berita/detail/apel-pagi-bersama/'.$post->id_post)->assertOk();
        $this->assertSame(11, Post::query()->findOrFail($post->id_post)->hits);

        // URL lama tanpa id tetap dapat dibuka lewat slug.
        $this->get('/berita/detail/apel-pagi-bersama')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('post.id', $post->id_post));
    }

    public function test_draft_or_missing_news_returns_404(): void
    {
        $draft = $this->makePost(['title' => 'Berita Belum Terbit', 'status' => 0]);

        $this->get('/berita/detail/berita-belum-terbit/'.$draft->id_post)
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('site/not-found'));

        $this->get('/berita/detail/tidak-ada')->assertNotFound();
    }

    public function test_legacy_md5_detail_url_redirects_to_canonical_url(): void
    {
        $post = $this->makePost(['title' => 'Berita Tautan Lama']);

        $this->get('/berita/detail/berita-tautan-lama/'.md5((string) $post->id_post))
            ->assertStatus(301)
            ->assertRedirect('/berita/detail/berita-tautan-lama/'.$post->id_post);
    }

    public function test_announcement_opened_from_news_url_redirects(): void
    {
        $announcement = $this->makePost(['title' => 'Panggilan Sidang', 'kategori' => 9]);

        $this->get('/berita/detail/panggilan-sidang/'.$announcement->id_post)
            ->assertStatus(301)
            ->assertRedirect('/pengumuman/detail/panggilan-sidang/'.$announcement->id_post);
    }
}
