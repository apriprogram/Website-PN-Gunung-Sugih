<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Models\NavigationMenu;
use App\Models\Slide;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomeTest extends TestCase
{
    use SiteTestHelpers;

    public function test_home_renders_published_content_and_layout_data(): void
    {
        $this->makePost(['title' => 'Berita Terbit Beranda']);
        $this->makePost(['title' => 'Berita Draf Beranda', 'status' => 0]);
        $this->makePost(['title' => 'Lelang Barang Beranda', 'kategori' => 5]);
        Slide::query()->create(['judul' => 'Slide Uji', 'image' => 'tidak-ada.png', 'sort' => 1, 'desc' => '<p>Deskripsi&nbsp;slide</p>']);
        NavigationMenu::query()->create(['menu_name' => 'Beranda', 'menu_slug' => 'beranda', 'parent_id' => 0, 'menu_status' => 1]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/home')
                ->where('news.0.title', 'Berita Terbit Beranda')
                ->has('news', 1)
                ->where('announcementTabs.0.items.0.title', 'Lelang Barang Beranda')
                ->where('announcementTabs.1.label', 'Lelang Barang dan Jasa')
                // Hanya slide dari admin yang tampil (slide bawaan dipakai bila admin belum mengisi).
                ->has('slides', 1)
                ->where('slides.0.title', 'Slide Uji')
                ->where('slides.0.description', 'Deskripsi slide')
                ->where('slides.0.image', '/assets/images/gedung-pn-gunung-sugih.webp')
                ->where('heroBackground', null)
                ->where('site.menu.0.label', 'Beranda')
                ->where('site.menu.0.url', '/')
                ->has('stats.history', 7)
            );
    }

    public function test_slides_without_media_file_use_plain_building_photo(): void
    {
        // Kartu hero hanya menampilkan foto tanpa teks/logo: banner cadangan berteks tidak dipakai lagi.
        Slide::query()->create(['judul' => 'Prosedur Pelaksanaan & Biaya Eksekusi', 'image' => 'tidak-ada.png', 'sort' => 1]);
        Slide::query()->create(['judul' => 'STOP GRATIFIKASI', 'image' => 'tidak-ada-juga.png', 'sort' => 2]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('slides', 2)
                ->where('slides.0.image', '/assets/images/gedung-pn-gunung-sugih.webp')
                ->where('slides.1.image', '/assets/images/gedung-pn-gunung-sugih.webp'));
    }

    public function test_all_admin_slides_are_shown_in_order(): void
    {
        foreach (range(1, 9) as $sort) {
            Slide::query()->create(['judul' => "Slide {$sort}", 'image' => 'tidak-ada.png', 'sort' => $sort]);
        }

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('slides', 9)
                ->where('slides.0.title', 'Slide 1')
                ->where('slides.8.title', 'Slide 9'));
    }

    public function test_slides_fall_back_to_defaults_when_admin_has_none(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('slides.0.tagline', 'Selamat Datang di Website Resmi')
                ->where('slides.1.badge', 'Zona Integritas'));
    }

    public function test_legacy_post_query_redirects_permanently(): void
    {
        $news = $this->makePost(['title' => 'Berita Lama Sekali']);
        $announcement = $this->makePost(['title' => 'Pengumuman Lama Sekali', 'kategori' => 8]);

        $this->get('/?post=berita-lama-sekali')
            ->assertStatus(301)
            ->assertRedirect('/berita/detail/berita-lama-sekali/'.$news->id_post);

        $this->get('/?post=pengumuman-lama-sekali')
            ->assertStatus(301)
            ->assertRedirect('/pengumuman/detail/pengumuman-lama-sekali/'.$announcement->id_post);
    }

    public function test_legacy_page_and_search_queries_redirect(): void
    {
        $page = $this->makePage(['judul' => 'Visi Misi Pengadilan']);

        $this->get('/?page='.$page->id_pages)
            ->assertStatus(301)
            ->assertRedirect('/halaman/'.$page->id_pages.'/visi-misi-pengadilan');

        $this->get('/?q=jadwal sidang')->assertStatus(301)->assertRedirect('/pencarian?q=jadwal%20sidang');
    }

    public function test_unknown_legacy_post_shows_friendly_404(): void
    {
        $this->get('/?post=tidak-ada-sama-sekali')
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('site/not-found'));
    }

    public function test_old_static_urls_redirect(): void
    {
        $this->get('/beranda')->assertStatus(301)->assertRedirect('/');
        $this->get('/berita/berita-terkini')->assertStatus(301)->assertRedirect('/berita');
        $this->get('/hubungi-kami/alamat')->assertStatus(301)->assertRedirect('/hubungi-kami');
    }
}
