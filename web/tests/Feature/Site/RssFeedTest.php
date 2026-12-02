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
