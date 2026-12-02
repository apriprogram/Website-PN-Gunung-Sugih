<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Models\Page;
use App\Models\Post;
use Tests\TestCase;

class SeoTest extends TestCase
{
    public function test_news_detail_renders_meta_tags_on_server(): void
    {
        $post = Post::query()->create([
            'title' => 'Sidang Keliling di Kecamatan Terbanggi',
            'title_slug' => 'sidang-keliling-di-kecamatan-terbanggi',
            'deskripsi' => '<p>Isi berita.</p><img src="https://media.example/uploads/terkini/foto.jpg">',
            'deskripsi_seo' => 'Ringkasan khusus untuk mesin pencari.',
            'kategori' => 2,
            'status' => 1,
            'date_post' => '2026-11-20 08:00:00',
        ]);

        $html = $this->get("/berita/detail/sidang-keliling-di-kecamatan-terbanggi/{$post->id_post}")->assertOk()->getContent();

        $this->assertStringContainsString('<title inertia>Sidang Keliling di Kecamatan Terbanggi | PN Gunung Sugih</title>', $html);
        $this->assertStringContainsString('name="description" content="Ringkasan khusus untuk mesin pencari."', $html);
        $this->assertStringContainsString('rel="canonical" href="'.url("/berita/detail/sidang-keliling-di-kecamatan-terbanggi/{$post->id_post}").'"', $html);
        $this->assertStringContainsString('property="og:image" content="https://media.example/uploads/terkini/foto.jpg"', $html);
        $this->assertStringContainsString('property="og:type" content="article"', $html);
        $this->assertStringContainsString('"@type":"NewsArticle"', $html);
    }

    public function test_page_without_image_falls_back_to_building_photo(): void
    {
        $page = Page::query()->create(['judul' => 'Sejarah Pengadilan', 'deskripsi' => '<p>Sejarah singkat pengadilan.</p>', 'status' => 1, 'date_post' => now()]);

        $html = $this->get("/halaman/{$page->id_pages}/sejarah-pengadilan")->assertOk()->getContent();

        $this->assertStringContainsString('name="description" content="Sejarah singkat pengadilan."', $html);
        $this->assertStringContainsString('property="og:image" content="'.url('/assets/images/gedung-pn-gunung-sugih.jpg').'"', $html);
        $this->assertStringContainsString('"@type":"WebPage"', $html);
    }

    public function test_more_news_endpoint_pages_by_offset(): void
    {
        foreach (range(1, 8) as $i) {
            Post::query()->create(['title' => "Berita {$i}", 'title_slug' => "berita-{$i}", 'deskripsi' => '-', 'kategori' => 2, 'status' => 1, 'date_post' => now()->subDays($i)]);
        }

        $this->getJson('/berita/lainnya?offset=0')->assertOk()->assertJsonCount(6, 'items')->assertJsonPath('items.0.title', 'Berita 1')->assertJsonPath('hasMore', true);
        $this->getJson('/berita/lainnya?offset=6')->assertOk()->assertJsonCount(2, 'items')->assertJsonPath('items.0.title', 'Berita 7')->assertJsonPath('hasMore', false);
    }

    public function test_sitemap_lists_published_content_only(): void
    {
        Post::query()->create(['title' => 'Berita Terbit', 'title_slug' => 'berita-terbit', 'deskripsi' => '-', 'kategori' => 2, 'status' => 1, 'date_post' => now()]);
        Post::query()->create(['title' => 'Berita Draf', 'title_slug' => 'berita-draf', 'deskripsi' => '-', 'kategori' => 2, 'status' => 0, 'date_post' => now()]);

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('/berita/detail/berita-terbit/', false)
            ->assertDontSee('berita-draf', false);
    }
}
