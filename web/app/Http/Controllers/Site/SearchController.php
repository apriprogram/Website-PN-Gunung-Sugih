<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Resources\Site\PostCardResource;
use App\Models\Page;
use App\Models\Post;
use App\Support\ContentHtml;
use App\Support\LegacyText;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/** Pencarian berita, pengumuman, dan halaman yang sudah terbit. */
class SearchController extends Controller
{
    private const MIN_LENGTH = 2;

    private const CARD_COLUMNS = ['id_post', 'title', 'title_slug', 'kategori', 'image', 'date_post', 'hits'];

    public function index(Request $request): Response
    {
        $term = mb_substr(trim((string) $request->query('q', '')), 0, 100);

        // Tabel berita & halaman ber-charset latin1: kata kunci yang tersisa setelah karakter tak terwakili
        // (mis. emoji) dibuang harus tetap cukup panjang, jika tidak scope search akan mengabaikan filter.
        $searchable = LegacyText::forSearch($term, LegacyText::LATIN1);

        return Inertia::render('site/search/index', [
            'q' => $term,
            'minLength' => self::MIN_LENGTH,
            'results' => mb_strlen($searchable) >= self::MIN_LENGTH ? $this->results($searchable) : null,
        ]);
    }

    /** @return array<string, array{total: int, url: string|null, items: list<array<string, mixed>>}> */
    private function results(string $term): array
    {
        $news = Post::query()->news()->published()->search($term);
        $announcements = Post::query()->announcements()->published()->search($term);
        $pages = Page::query()->published()->search($term);

        return [
            'news' => [
                'total' => (clone $news)->count(),
                'url' => route('news.index', ['q' => $term], false),
                'items' => PostCardResource::collection(
                    $news->latestFirst()->limit(6)->get([...self::CARD_COLUMNS, DB::raw('LEFT(deskripsi, 800) AS deskripsi')]),
                )->resolve(),
            ],
            'announcements' => [
                'total' => (clone $announcements)->count(),
                'url' => route('announcements.index', ['q' => $term], false),
                'items' => PostCardResource::collection(
                    $announcements->latestFirst()->limit(6)->get([...self::CARD_COLUMNS, DB::raw('LEFT(deskripsi, 600) AS deskripsi')]),
                )->resolve(),
            ],
            'pages' => [
                'total' => (clone $pages)->count(),
                'url' => null,
                'items' => $pages->orderByDesc('hits')->limit(12)
                    ->get(['id_pages', 'judul', DB::raw('LEFT(deskripsi, 800) AS deskripsi')])
                    ->map(static fn (Page $page): array => [
                        'id' => $page->id_pages,
                        'title' => $page->judul,
                        'url' => route('pages.show', ['page' => $page->id_pages, 'slug' => $page->slug()], false),
                        'excerpt' => ContentHtml::excerpt($page->deskripsi, 160),
                    ])
                    ->all(),
            ],
        ];
    }
}
