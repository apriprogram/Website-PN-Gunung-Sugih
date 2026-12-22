<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Http\Controllers\Site\Support\RssFeeds;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Feed RSS Mahkamah Agung & Badilum (Http::fake, tanpa akses jaringan). */
class RssFeedTest extends TestCase
{
    private function rss(int $items): string
    {
        $entries = '';
        for ($i = 1; $i <= $items; $i++) {
            $entries .= "<item><title><![CDATA[Berita &amp; Kabar {$i}]]></title><link>https://www.mahkamahagung.go.id/id/berita/{$i}</link><pubDate>Mon, 19 Oct 2026 08:0{$i}:00 +0700</pubDate></item>";
        }

        return '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Feed</title>'.$entries.'</channel></rss>';
    }

    private function fakeFeeds(): void
    {
        Http::fake([
            '*rss.pt-yogyakarta.go.id/?mari' => Http::response($this->rss(7)),
            '*rss.pt-yogyakarta.go.id/?badilum' => Http::response('Server error', 500),
            '*rss.pt-yogyakarta.go.id/?maripengumuman*' => Http::response('<html>bukan xml</html>'),
            '*rss.pt-yogyakarta.go.id/?badilumpengumuman*' => fn () => throw new ConnectionException('timeout'),
        ]);
    }

    public function test_feeds_are_parsed_limited_and_failures_are_null(): void
    {
        $this->fakeFeeds();

        $feeds = app(RssFeeds::class)->all();
        $sent = Http::recorded()->count();

        $this->assertCount(5, $feeds['berita-ma']['items']);
        $this->assertSame('Berita & Kabar 1', $feeds['berita-ma']['items'][0]['title']);
        $this->assertSame('https://www.mahkamahagung.go.id/id/berita/1', $feeds['berita-ma']['items'][0]['link']);
        $this->assertStringStartsWith('2026-10-19T', (string) $feeds['berita-ma']['items'][0]['date']);
        $this->assertNull($feeds['berita-badilum']['items']);
        $this->assertNull($feeds['pengumuman-ma']['items']);
        $this->assertNull($feeds['pengumuman-badilum']['items']);
        $this->assertSame('mahkamahagung.go.id', $feeds['pengumuman-ma']['sourceLabel']);

        // Panggilan berikutnya memakai cache (termasuk feed yang gagal), tanpa request baru.
        app(RssFeeds::class)->all();
        $this->assertSame($sent, Http::recorded()->count());
    }

    public function test_failed_feed_falls_back_to_last_good_items(): void
    {
        // Ambil pertama berhasil → tersimpan sebagai salinan terakhir yang baik; setelah itu sumber gangguan.
        $down = false;
        Http::fake(['*rss.pt-yogyakarta.go.id/*' => function () use (&$down) {
            return $down ? Http::response('Server error', 500) : Http::response($this->rss(3));
        }]);
        app(RssFeeds::class)->all();

        // Cache utama kedaluwarsa, lalu sumber gangguan: yang tampil tetap berita terakhir, bukan null.
        foreach (array_keys(RssFeeds::FEEDS) as $key) {
            \Illuminate\Support\Facades\Cache::forget(RssFeeds::CACHE_PREFIX.$key);
        }
        $down = true;

        $feeds = app(RssFeeds::class)->all();

        $this->assertCount(3, $feeds['berita-ma']['items']);
        $this->assertSame('Berita & Kabar 1', $feeds['berita-badilum']['items'][0]['title']);
    }

    public function test_unsafe_links_are_dropped(): void
    {
        $xml = '<rss><channel><item><title>Aman</title><link>https://badilum.mahkamahagung.go.id/a</link></item>'
            .'<item><title>Berbahaya</title><link>javascript:alert(1)</link></item></channel></rss>';

        $items = app(RssFeeds::class)->parse($xml);

        $this->assertSame([['title' => 'Aman', 'link' => 'https://badilum.mahkamahagung.go.id/a', 'date' => null]], $items);
    }

    public function test_home_loads_feeds_as_deferred_prop(): void
    {
        $this->fakeFeeds();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/home')
                ->missing('feeds')
                ->loadDeferredProps('feeds', fn (Assert $reload) => $reload
                    ->has('feeds.berita-ma.items', 5)
                    ->where('feeds.berita-badilum.items', null)));
    }
}
