<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site\Support;

use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use SimpleXMLElement;
use Throwable;

/**
 * Berita & pengumuman Mahkamah Agung dan Ditjen Badilum dari agregator RSS yang sama dengan website lama
 * (rss.pt-yogyakarta.go.id). Diambil paralel dengan batas waktu singkat dan di-cache, sehingga beranda
 * tidak pernah gagal/lambat karena sumber luar: feed yang gagal dikembalikan dengan `items = null`.
 */
final class RssFeeds
{
    public const CACHE_PREFIX = 'site:rss:';

    private const SUCCESS_TTL_MINUTES = 60;

    /** Feed gagal dicoba ulang lebih cepat, tetapi tidak di setiap request. */
    private const FAILURE_TTL_MINUTES = 5;

    private const TIMEOUT_SECONDS = 4;

    private const MAX_ITEMS = 5;

    /** @var array<string, array{title: string, url: string, source: string, sourceLabel: string}> */
    public const FEEDS = [
        'berita-ma' => [
            'title' => 'Berita Mahkamah Agung',
            'url' => 'https://rss.pt-yogyakarta.go.id/?mari',
            'source' => 'https://www.mahkamahagung.go.id/id/berita',
            'sourceLabel' => 'mahkamahagung.go.id',
        ],
        'berita-badilum' => [
            'title' => 'Berita Ditjen Badan Peradilan Umum',
            'url' => 'https://rss.pt-yogyakarta.go.id/?badilum',
            'source' => 'https://badilum.mahkamahagung.go.id/',
            'sourceLabel' => 'badilum.mahkamahagung.go.id',
        ],
        'pengumuman-ma' => [
            'title' => 'Pengumuman Mahkamah Agung',
            'url' => 'https://rss.pt-yogyakarta.go.id/?maripengumuman&chan=title&num=5&utf=y',
            'source' => 'https://www.mahkamahagung.go.id/id/pengumuman',
            'sourceLabel' => 'mahkamahagung.go.id',
        ],
        'pengumuman-badilum' => [
            'title' => 'Pengumuman Ditjen Badan Peradilan Umum',
            'url' => 'https://rss.pt-yogyakarta.go.id/?badilumpengumuman&chan=title&num=5&utf=y',
            'source' => 'https://badilum.mahkamahagung.go.id/',
            'sourceLabel' => 'badilum.mahkamahagung.go.id',
        ],
    ];

    /**
     * @return array<string, array{key: string, title: string, source: string, sourceLabel: string, items: list<array{title: string, link: string, date: string|null}>|null}>
     */
    public function all(): array
    {
        $items = [];
        $missing = [];
        foreach (array_keys(self::FEEDS) as $key) {
            $cached = Cache::get(self::CACHE_PREFIX.$key);
            if (is_array($cached) && array_key_exists('items', $cached)) {
                $items[$key] = $cached['items'];
            } else {
                $missing[] = $key;
            }
        }

        if ($missing !== []) {
            foreach ($this->fetch($missing) as $key => $feedItems) {
                $items[$key] = $feedItems;
                $ttl = $feedItems === null ? self::FAILURE_TTL_MINUTES : self::SUCCESS_TTL_MINUTES;
                Cache::put(self::CACHE_PREFIX.$key, ['items' => $feedItems], now()->addMinutes($ttl));
            }
        }

        $result = [];
        foreach (self::FEEDS as $key => $feed) {
            $result[$key] = [
                'key' => $key,
                'title' => $feed['title'],
                'source' => $feed['source'],
                'sourceLabel' => $feed['sourceLabel'],
                'items' => $items[$key] ?? null,
            ];
        }

        return $result;
    }

    /**
     * @param  list<string>  $keys
     * @return array<string, list<array{title: string, link: string, date: string|null}>|null>
     */
    private function fetch(array $keys): array
    {
        try {
            $responses = Http::pool(static function (Pool $pool) use ($keys): array {
                $requests = [];
                foreach ($keys as $key) {
                    $requests[] = $pool->as($key)
                        ->timeout(self::TIMEOUT_SECONDS)
                        ->connectTimeout(self::TIMEOUT_SECONDS)
                        ->withHeaders(['Accept' => 'application/rss+xml, application/xml, text/xml'])
                        ->get(self::FEEDS[$key]['url']);
                }

                return $requests;
            });
        } catch (Throwable $e) {
            Log::warning('RSS: gagal mengambil feed', ['error' => $e->getMessage()]);

            return array_fill_keys($keys, null);
        }

        $result = [];
        foreach ($keys as $key) {
            $response = $responses[$key] ?? null;
            $result[$key] = $response instanceof Response && $response->successful() ? $this->parse($response->body()) : null;

            if ($result[$key] === null) {
                Log::warning('RSS: feed tidak dapat dibaca', ['feed' => $key]);
            }
        }

        return $result;
    }

    /** @return list<array{title: string, link: string, date: string|null}>|null */
    public function parse(string $xml): ?array
    {
        if (trim($xml) === '') {
            return null;
        }

        $previous = libxml_use_internal_errors(true);
        try {
            $rss = simplexml_load_string($xml, SimpleXMLElement::class, LIBXML_NOCDATA | LIBXML_NONET);
        } finally {
            libxml_clear_errors();
            libxml_use_internal_errors($previous);
        }

        if (! $rss instanceof SimpleXMLElement || ! isset($rss->channel)) {
            return null;
        }

        $items = [];
        foreach ($rss->channel->item as $item) {
            $title = trim(html_entity_decode(strip_tags((string) $item->title), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
            $link = trim((string) $item->link);
            if ($title === '' || preg_match('#^https?://#i', $link) !== 1) {
                continue;
            }

            $items[] = ['title' => $title, 'link' => $link, 'date' => $this->date((string) $item->pubDate)];
            if (count($items) >= self::MAX_ITEMS) {
                break;
            }
        }

        return $items;
    }

    private function date(string $value): ?string
    {
        $value = trim($value);
        if ($value === '') {
            return null;
        }

        try {
            return Carbon::parse($value)->toIso8601String();
        } catch (Throwable) {
            return null;
        }
    }
}
