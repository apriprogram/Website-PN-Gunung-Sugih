<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Support\SiteNavigation;
use App\Http\Resources\Site\PostCardResource;
use App\Models\Album;
use App\Models\Page;
use App\Models\Post;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

/**
 * /sitemap.xml otomatis: halaman tetap, semua berita, pengumuman, halaman, dan album yang terbit.
 * Di-cache (kunci site:sitemap) dan dikosongkan otomatis oleh SiteCache saat konten disimpan.
 */
class SitemapController extends Controller
{
    private const STATIC_ROUTES = [
        'home' => ['daily', '1.0'],
        'news.index' => ['daily', '0.9'],
        'announcements.index' => ['daily', '0.9'],
        'schedule.index' => ['daily', '0.8'],
        'gallery.index' => ['weekly', '0.6'],
        'videos.index' => ['weekly', '0.6'],
        'employees.index' => ['monthly', '0.6'],
        'faq.index' => ['monthly', '0.5'],
        'integrity-zone.index' => ['monthly', '0.5'],
        'contact.index' => ['monthly', '0.5'],
    ];

    public function __invoke(): Response
    {
        $xml = Cache::remember('site:sitemap', SiteNavigation::CACHE_TTL, fn (): string => $this->build());

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    private function build(): string
    {
        $urls = [];

        foreach (self::STATIC_ROUTES as $name => [$frequency, $priority]) {
            $urls[] = $this->entry(route($name), null, $frequency, $priority);
        }

        Post::query()->published()->latestFirst()
            ->get(['id_post', 'title', 'title_slug', 'kategori', 'date_post', 'last_update'])
            ->each(function (Post $post) use (&$urls): void {
                $urls[] = $this->entry(url(PostCardResource::urlFor($post)), $post->last_update ?? $post->date_post, 'monthly', $post->isNews() ? '0.8' : '0.7');
            });

        Page::query()->published()->orderBy('id_pages')
            ->get(['id_pages', 'judul', 'date_post', 'last_update'])
            ->each(function (Page $page) use (&$urls): void {
                $urls[] = $this->entry($page->url(), $page->last_update ?? $page->date_post, 'monthly', '0.7');
            });

        Album::query()->visible()->orderBy('id')
            ->get(['id', 'nama'])
            ->each(function (Album $album) use (&$urls): void {
                $urls[] = $this->entry(route('gallery.show', ['album' => $album->id, 'slug' => $album->slug()]), null, 'monthly', '0.4');
            });

        return '<?xml version="1.0" encoding="UTF-8"?>'."\n"
            .'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n"
            .implode("\n", $urls)."\n"
            .'</urlset>'."\n";
    }

    private function entry(string $loc, ?\DateTimeInterface $modified, string $frequency, string $priority): string
    {
        $lastmod = $modified !== null ? '<lastmod>'.$modified->format('Y-m-d').'</lastmod>' : '';

        return '  <url><loc>'.htmlspecialchars($loc, ENT_XML1 | ENT_QUOTES, 'UTF-8').'</loc>'.$lastmod
            .'<changefreq>'.$frequency.'</changefreq><priority>'.$priority.'</priority></url>';
    }
}
