<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AnnouncementTest extends TestCase
{
    use SiteTestHelpers;

    public function test_index_filters_by_category(): void
    {
        $this->makePost(['title' => 'Lelang Eksekusi', 'kategori' => 5]);
        $this->makePost(['title' => 'Penerimaan CPNS', 'kategori' => 7]);
        $this->makePost(['title' => 'Berita Biasa']);

        $this->get('/pengumuman')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/announcements/index')
                ->has('posts.data', 2)
                ->has('categories', 2));

        $this->get('/pengumuman?kategori=7')
            ->assertInertia(fn (Assert $page) => $page->has('posts.data', 1)->where('posts.data.0.title', 'Penerimaan CPNS')->where('filters.kategori', '7'));
    }

    public function test_show_includes_attachment_and_counts_view(): void
    {
        $post = $this->makePost(['title' => 'Panggilan Tergugat', 'kategori' => 6, 'image' => 'relaas-tergugat.pdf']);

        $this->get('/pengumuman/detail/panggilan-tergugat/'.$post->id_post)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/announcements/show')
                ->where('post.title', 'Panggilan Tergugat')
                ->where('post.hits', 1)
                ->where('post.attachment.name', 'relaas-tergugat.pdf')
                ->where('post.attachment.extension', 'pdf')
                ->where('post.attachment.url', fn (string $url) => str_ends_with($url, '/publikasi/relaas-tergugat.pdf')));
    }

    public function test_draft_announcement_returns_404(): void
    {
        $post = $this->makePost(['title' => 'Pengumuman Draf', 'kategori' => 8, 'status' => 0]);

        $this->get('/pengumuman/detail/pengumuman-draf/'.$post->id_post)
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('site/not-found'));
    }

    public function test_legacy_md5_detail_url_redirects_to_canonical_url(): void
    {
        $post = $this->makePost(['title' => 'Lelang Eksekusi Lama', 'kategori' => 5]);

        $this->get('/pengumuman/detail/slug-lama-apa-saja/'.md5((string) $post->id_post))
            ->assertStatus(301)
            ->assertRedirect('/pengumuman/detail/lelang-eksekusi-lama/'.$post->id_post);

        $this->get('/pengumuman/detail/apa-saja/'.md5('999999999'))->assertNotFound();
    }

    public function test_legacy_category_url_redirects(): void
    {
        $this->get('/layanan-publik/pengumuman/kategori/5')->assertStatus(301)->assertRedirect('/pengumuman?kategori=5');
        $this->get('/layanan-publik/pengumuman/kategori/2')->assertStatus(301)->assertRedirect('/pengumuman');
        $this->get('/layanan-publik/pengumuman')->assertStatus(301)->assertRedirect('/pengumuman');
    }
}
