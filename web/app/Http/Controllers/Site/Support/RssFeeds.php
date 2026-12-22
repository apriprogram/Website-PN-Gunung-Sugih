<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site\Support;

use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use DOMDocument;
use DOMElement;
use DOMXPath;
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

    /** Salinan terakhir yang berhasil, dipakai saat sumber gagal (agar beranda tidak menampilkan "Gagal memuat"). */
    public const STALE_PREFIX = 'site:rss-last-good:';

    private const STALE_TTL_DAYS = 7;

    private const SUCCESS_TTL_MINUTES = 60;

    /** Feed gagal dicoba ulang lebih cepat, tetapi tidak di setiap request. */
    private const FAILURE_TTL_MINUTES = 5;

    private const TIMEOUT_SECONDS = 4;

    private const MAX_ITEMS = 5;

    /** @var array<string, array{title: string, url: string, source: string, sourceLabel: string, format?: string, ttl?: int}> */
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
        // PT Tanjung Karang tidak menyediakan RSS/API: daftar dibaca dari halaman websitenya,
        // disegarkan tiap 15 menit agar tetap sinkron.
        'berita-pt' => [
            'title' => 'Berita Pengadilan Tinggi Tanjung Karang',
            'url' => 'https://pt-tanjungkarang.go.id/berita/berita-kegiatan',
            'source' => 'https://pt-tanjungkarang.go.id/berita/berita-kegiatan',
            'sourceLabel' => 'pt-tanjungkarang.go.id',
            'format' => 'html-news',
            'ttl' => 15,
        ],
        'pengumuman-pt' => [
            'title' => 'Pengumuman Pengadilan Tinggi Tanjung Karang',
            'url' => 'https://pt-tanjungkarang.go.id/layanan-publik/pengumuman',
            'source' => 'https://pt-tanjungkarang.go.id/layanan-publik/pengumuman',
            'sourceLabel' => 'pt-tanjungkarang.go.id',
            'format' => 'html',
            'ttl' => 15,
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
                if ($feedItems === null) {
                    // Sumber sedang gangguan: tampilkan data terakhir yang berhasil (bila ada), bukan pesan gagal.
                    $stale = Cache::get(self::STALE_PREFIX.$key);
                    $feedItems = is_array($stale) ? $stale : null;
                    $items[$key] = $feedItems;
                    Cache::put(self::CACHE_PREFIX.$key, ['items' => $feedItems], now()->addMinutes(self::FAILURE_TTL_MINUTES));

                    continue;
                }

                Cache::put(self::STALE_PREFIX.$key, $feedItems, now()->addDays(self::STALE_TTL_DAYS));
                $items[$key] = $feedItems;
                $ttl = self::FEEDS[$key]['ttl'] ?? self::SUCCESS_TTL_MINUTES;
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
                        ->withHeaders([
                            'Accept' => 'application/rss+xml, application/xml, text/xml, text/html',
                            'User-Agent' => 'Mozilla/5.0 (compatible; PNGunungSugihWeb/1.0)',
                        ])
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
            $body = $response instanceof Response && $response->successful() ? $response->body() : null;
            $result[$key] = $body === null ? null : match (self::FEEDS[$key]['format'] ?? 'rss') {
                'html' => $this->parseAnnouncementTable($body),
                'html-news' => $this->parseNewsCards($body),
                default => $this->parse($body),
            };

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

    /**
     * Halaman pengumuman PT Tanjung Karang: tiap baris tabel berisi judul (span tebal), tanggal (abbr,
     * mis. "30 Oktober 2026") dan tombol "Lihat" (tautan detail). Bila struktur berubah/kosong → null.
     *
     * @return list<array{title: string, link: string, date: string|null}>|null
     */
    public function parseAnnouncementTable(string $html): ?array
    {
        if (trim($html) === '') {
            return null;
        }

        $previous = libxml_use_internal_errors(true);
        try {
            $dom = new DOMDocument();
            $loaded = $dom->loadHTML('<?xml encoding="UTF-8">'.$html, LIBXML_NONET);
        } finally {
            libxml_clear_errors();
            libxml_use_internal_errors($previous);
        }
        if (! $loaded) {
            return null;
        }

        $xpath = new DOMXPath($dom);
        $rows = $xpath->query('//table//tbody/tr');
        if ($rows === false) {
            return null;
        }

        $items = [];
        foreach ($rows as $row) {
            $titleNode = $xpath->query('.//span[contains(concat(" ", normalize-space(@class), " "), " font-weight-bold ")]', $row);
            $linkNode = $xpath->query('.//a[@href]', $row);
            $dateNode = $xpath->query('.//abbr', $row);

            $title = trim((string) preg_replace('/\s+/u', ' ', $titleNode !== false ? (string) $titleNode->item(0)?->textContent : ''));
            $anchor = $linkNode !== false ? $linkNode->item(0) : null;
            $link = $anchor instanceof DOMElement ? trim($anchor->getAttribute('href')) : '';
            if ($title === '' || preg_match('#^https?://#i', $link) !== 1) {
                continue;
            }

            $date = $dateNode !== false ? (string) $dateNode->item(0)?->textContent : '';
            $items[] = ['title' => $title, 'link' => $link, 'date' => $this->indonesianDate($date)];
            if (count($items) >= self::MAX_ITEMS) {
                break;
            }
        }

        return $items === [] ? null : $items;
    }

    /**
     * Halaman berita kegiatan PT Tanjung Karang: tiap kartu `.blog-horizontal` berisi judul bertautan (h5 > a)
     * dan baris info dengan tanggal (mis. "Kamis, 17 Desember 2026"). Bila struktur berubah/kosong → null.
     *
     * @return list<array{title: string, link: string, date: string|null}>|null
     */
    public function parseNewsCards(string $html): ?array
    {
        $xpath = $this->htmlXPath($html);
        if ($xpath === null) {
            return null;
        }

        $cards = $xpath->query('//div[contains(concat(" ", normalize-space(@class), " "), " blog-horizontal ")]');
        if ($cards === false) {
            return null;
        }

        $items = [];
        foreach ($cards as $card) {
            $anchor = $xpath->query('.//h5//a[@href]', $card);
            $anchor = $anchor !== false ? $anchor->item(0) : null;
            if (! $anchor instanceof DOMElement) {
                continue;
            }

            $title = trim((string) preg_replace('/\s+/u', ' ', $anchor->textContent));
            $link = trim($anchor->getAttribute('href'));
            if ($title === '' || preg_match('#^https?://#i', $link) !== 1) {
                continue;
            }

            $date = null;
            $infos = $xpath->query('.//li', $card);
            foreach ($infos !== false ? $infos : [] as $info) {
                $date = $this->indonesianDate($info->textContent);
                if ($date !== null) {
                    break;
                }
            }

            $items[] = ['title' => $title, 'link' => $link, 'date' => $date];
            if (count($items) >= self::MAX_ITEMS) {
                break;
            }
        }

        return $items === [] ? null : $items;
    }

    private function htmlXPath(string $html): ?DOMXPath
    {
        if (trim($html) === '') {
            return null;
        }

        $previous = libxml_use_internal_errors(true);
        try {
            $dom = new DOMDocument();
            $loaded = $dom->loadHTML('<?xml encoding="UTF-8">'.$html, LIBXML_NONET);
        } finally {
            libxml_clear_errors();
            libxml_use_internal_errors($previous);
        }

        return $loaded ? new DOMXPath($dom) : null;
    }

    /** "30 Oktober 2026" → ISO 8601 (null bila tidak dikenali). */
    private function indonesianDate(string $value): ?string
    {
        $months = [
            'januari' => 1, 'februari' => 2, 'maret' => 3, 'april' => 4, 'mei' => 5, 'juni' => 6,
            'juli' => 7, 'agustus' => 8, 'september' => 9, 'oktober' => 10, 'november' => 11, 'desember' => 12,
        ];
        if (preg_match('/(\d{1,2})\s+([a-z]+)\s+(\d{4})/i', trim($value), $match) !== 1) {
            return null;
        }
        $month = $months[strtolower($match[2])] ?? null;
        if ($month === null) {
            return null;
        }

        return Carbon::create((int) $match[3], $month, (int) $match[1])?->toIso8601String();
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
