<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SearchTest extends TestCase
{
    use SiteTestHelpers;

    public function test_search_returns_published_news_announcements_and_pages(): void
    {
        $this->makePost(['title' => 'Mediasi Perdata Berhasil']);
        $this->makePost(['title' => 'Jadwal Mediasi Draf', 'status' => 0]);
        $this->makePost(['title' => 'Panggilan Mediasi', 'kategori' => 6]);
        $this->makePage(['judul' => 'Prosedur Mediasi']);
        $this->makePage(['judul' => 'Mediasi Tersembunyi', 'status' => 0]);

        $this->get('/pencarian?q=mediasi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/search/index')
                ->where('q', 'mediasi')
                ->where('results.news.total', 1)
                ->where('results.news.items.0.title', 'Mediasi Perdata Berhasil')
                ->where('results.announcements.total', 1)
                ->where('results.announcements.items.0.title', 'Panggilan Mediasi')
                ->where('results.pages.total', 1)
                ->where('results.pages.items.0.title', 'Prosedur Mediasi'));
    }

    public function test_unsearchable_characters_do_not_error_or_match_everything(): void
    {
        $this->makePost(['title' => 'Mediasi Perdata']);

        // Emoji tidak muat di kolom latin1: diabaikan, tetapi tidak membuat semua berita cocok.
        $this->get('/pencarian?q='.rawurlencode('😀😀'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('results', null));

        $this->get('/pencarian?q='.rawurlencode('mediasi 😀'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('results.news.total', 1));

        $this->get('/berita?q='.rawurlencode('😀 mediasi'))->assertOk();
        $this->get('/video?q='.rawurlencode('sidang 😀'))->assertOk();
    }

    public function test_short_query_returns_no_results(): void
    {
        $this->get('/pencarian?q=a')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('results', null)->where('minLength', 2));
    }
}
