<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Http\Controllers\Site\Support\RssFeeds;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

final class PtAnnouncementFeedTest extends TestCase
{
    public function test_parses_pt_tanjungkarang_announcement_table(): void
    {
        $html = (string) file_get_contents(base_path('tests/fixtures/pt-tanjungkarang-pengumuman.html'));

        $items = app(RssFeeds::class)->parseAnnouncementTable($html);

        $this->assertNotNull($items);
        $this->assertCount(5, $items);
        $this->assertSame('PENGUMUMAN PELAKSANAAN TES PROFILE ASSESSMENT DAN WAWANCARA', $items[0]['title']);
        $this->assertStringStartsWith('https://pt-tanjungkarang.go.id/pengumuman/detail/', $items[0]['link']);
        $this->assertStringStartsWith('2026-10-30', (string) $items[0]['date']);
    }

    public function test_unexpected_markup_returns_null(): void
    {
        $this->assertNull(app(RssFeeds::class)->parseAnnouncementTable('<html><body><p>Maintenance</p></body></html>'));
        $this->assertNull(app(RssFeeds::class)->parseNewsCards('<html><body><p>Maintenance</p></body></html>'));
    }

    public function test_parses_pt_tanjungkarang_news_cards(): void
    {
        $html = (string) file_get_contents(base_path('tests/fixtures/pt-tanjungkarang-berita.html'));

        $items = app(RssFeeds::class)->parseNewsCards($html);

        $this->assertNotNull($items);
        $this->assertCount(5, $items);
        $this->assertSame('Pelantikan Dan Serah Terima Jabatan Ketua Pengadilan Negeri Tanjungkarang', $items[0]['title']);
        $this->assertStringStartsWith('https://pt-tanjungkarang.go.id/berita/detail/', $items[0]['link']);
        $this->assertStringStartsWith('2026-12-17', (string) $items[0]['date']);
    }

    public function test_feed_is_included_and_fetched_from_html(): void
    {
        Cache::flush();
        $html = (string) file_get_contents(base_path('tests/fixtures/pt-tanjungkarang-pengumuman.html'));
        Http::fake([
            'pt-tanjungkarang.go.id/*' => Http::response($html, 200, ['Content-Type' => 'text/html']),
            '*' => Http::response('', 500),
        ]);

        $feeds = app(RssFeeds::class)->all();

        $this->assertSame('pt-tanjungkarang.go.id', $feeds['pengumuman-pt']['sourceLabel']);
        $this->assertCount(5, (array) $feeds['pengumuman-pt']['items']);
    }
}
