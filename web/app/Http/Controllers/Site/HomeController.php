<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Concerns\RendersNotFound;
use App\Http\Controllers\Site\Support\CourtSchedule;
use App\Http\Controllers\Site\Support\HomeContent;
use App\Http\Controllers\Site\Support\RssFeeds;
use App\Http\Controllers\Site\Support\SiteNavigation;
use App\Http\Resources\Site\PostCardResource;
use App\Models\Post;
use App\Services\VisitorTracker;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    use RendersNotFound;

    public function __construct(private readonly SiteNavigation $navigation) {}

    public function index(Request $request, HomeContent $content, VisitorTracker $visitors, RssFeeds $feeds, CourtSchedule $schedule): Response|RedirectResponse
    {
        $legacy = $this->legacyRedirect($request);
        if ($legacy !== null) {
            return $legacy;
        }

        return Inertia::render('site/home', [
            ...$content->toArray(),
            'stats' => $visitors->stats(),
            // Sumber luar (RSS) dan database SIPP dimuat setelah halaman tampil agar beranda tidak tertahan.
            'feeds' => Inertia::defer(static fn (): array => $feeds->all(), 'feeds'),
            'schedule' => Inertia::defer(static fn (): array => $schedule->forDate(CourtSchedule::dateFrom(null)), 'schedule'),
        ]);
    }

    /** URL website lama: `/?post=slug`, `/?page=id` dan form pencarian `/?q=`. */
    private function legacyRedirect(Request $request): ?RedirectResponse
    {
        $slug = $request->query('post');
        if (is_string($slug) && trim($slug) !== '') {
            $post = Post::query()->published()->where('title_slug', trim($slug))->first(['id_post', 'title', 'title_slug', 'kategori']);
            if ($post === null) {
                $this->notFound('Berita tidak ditemukan');
            }

            return redirect(PostCardResource::urlFor($post), 301);
        }

        $page = $request->query('page');
        if (is_string($page) && trim($page) !== '') {
            $id = $this->navigation->pageIdFromKey(trim($page));
            if ($id === null) {
                $this->notFound();
            }

            return redirect($this->navigation->pageUrl($id), 301);
        }

        $term = $request->query('q');
        if (is_string($term) && trim($term) !== '') {
            return redirect(route('search', ['q' => trim($term)], false), 301);
        }

        return null;
    }
}
