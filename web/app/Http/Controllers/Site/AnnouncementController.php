<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Enums\PostCategory;
use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Concerns\CountsViews;
use App\Http\Controllers\Site\Concerns\FindsPublishedPost;
use App\Http\Controllers\Site\Concerns\RendersNotFound;
use App\Http\Resources\Site\PostCardResource;
use App\Http\Resources\Site\PostResource;
use App\Models\Post;
use App\Support\Seo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/** Pengumuman (tb_post selain berita/artikel). */
class AnnouncementController extends Controller
{
    use CountsViews;
    use FindsPublishedPost;
    use RendersNotFound;

    private const CARD_COLUMNS = ['id_post', 'title', 'title_slug', 'kategori', 'image', 'date_post', 'hits'];

    public function index(Request $request): Response
    {
        $category = PostCategory::tryFrom((int) $request->query('kategori'));
        $filters = [
            'q' => mb_substr(trim((string) $request->query('q', '')), 0, 100),
            'kategori' => $category !== null && ! $category->isNews() ? (string) $category->value : '',
        ];

        $posts = Post::query()
            ->announcements()
            ->published()
            ->when($filters['kategori'] !== '', static fn ($query) => $query->where('kategori', (int) $filters['kategori']))
            ->search($filters['q'])
            ->latestFirst()
            ->paginate(10, [...self::CARD_COLUMNS, DB::raw('LEFT(deskripsi, 600) AS deskripsi')])
            ->withQueryString();

        /** @var array<int, int> $counts */
        $counts = Post::query()->announcements()->published()->whereNotNull('kategori')
            ->selectRaw('kategori, COUNT(*) AS total')
            ->groupBy('kategori')
            ->pluck('total', 'kategori')
            ->all();

        return Inertia::render('site/announcements/index', [
            'posts' => PostCardResource::collection($posts),
            'filters' => $filters,
            'categories' => array_values(array_filter(
                array_map(static fn (array $option): array => [...$option, 'count' => (int) ($counts[$option['value']] ?? 0)], PostCategory::announcementOptions()),
                static fn (array $option): bool => $option['count'] > 0 || (string) $option['value'] === $filters['kategori'],
            )),
            'total' => Post::query()->announcements()->published()->count(),
        ]);
    }

    /** {id} = id post, md5(id) dari tautan website lama, atau kosong (cari lewat slug). */
    public function show(Request $request, string $slug, ?string $id = null): Response|RedirectResponse
    {
        [$post, $legacyKey] = $this->findPublishedPost($slug, $id);

        if ($post === null) {
            $this->notFound('Pengumuman tidak ditemukan', 'Pengumuman yang Anda cari tidak tersedia atau belum dipublikasikan.');
        }

        if ($legacyKey || $post->isNews()) {
            return redirect(PostCardResource::urlFor($post), 301);
        }

        if ($this->isFirstView($request, 'post:'.$post->id_post)) {
            Post::query()->whereKey($post->id_post)->toBase()->increment('hits');
            $post->hits = (int) $post->hits + 1;
        }

        $related = Post::query()
            ->announcements()
            ->published()
            ->whereKeyNot($post->id_post)
            ->when($post->kategori !== null, static fn ($query) => $query->where('kategori', $post->kategori))
            ->latestFirst()
            ->limit(5)
            ->get(self::CARD_COLUMNS);

        return Inertia::render('site/announcements/show', [
            'seo' => Seo::forPost($post),
            'post' => PostResource::make($post)->resolve(),
            'related' => PostCardResource::collection($related)->resolve(),
        ]);
    }

    /** URL lama /layanan-publik/pengumuman/kategori/{kategori}. */
    public function legacyCategory(int $kategori): RedirectResponse
    {
        $category = PostCategory::tryFrom($kategori);
        $query = $category !== null && ! $category->isNews() ? ['kategori' => $category->value] : [];

        return redirect(route('announcements.index', $query, false), 301);
    }
}
