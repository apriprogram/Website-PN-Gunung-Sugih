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
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/** Berita & artikel (tb_post kategori 1–2). */
class NewsController extends Controller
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
            'kategori' => $category?->isNews() ? (string) $category->value : '',
        ];

        $posts = Post::query()
            ->news()
            ->published()
            ->when($filters['kategori'] !== '', static fn ($query) => $query->where('kategori', (int) $filters['kategori']))
            ->search($filters['q'])
            ->latestFirst()
            ->paginate(9, [...self::CARD_COLUMNS, DB::raw('LEFT(deskripsi, 800) AS deskripsi')])
            ->withQueryString();

        /** @var array<int, int> $counts */
        $counts = Post::query()->news()->published()
            ->selectRaw('kategori, COUNT(*) AS total')
            ->groupBy('kategori')
            ->pluck('total', 'kategori')
            ->all();

        return Inertia::render('site/news/index', [
            'posts' => PostCardResource::collection($posts),
            'filters' => $filters,
            'categories' => array_map(static fn (array $option): array => [
                ...$option,
                'count' => (int) ($counts[$option['value']] ?? 0),
            ], PostCategory::newsOptions()),
            'total' => array_sum(array_map('intval', $counts)),
        ]);
    }

    /**
     * JSON untuk tombol "Tampilkan lebih banyak" di beranda: `?offset=` (mulai dari berita ke-n terbaru), maks 6 per muat.
     */
    public function more(Request $request): JsonResponse
    {
        $offset = max(0, min(10000, (int) $request->query('offset', 0)));
        $limit = 6;

        $posts = Post::query()
            ->news()
            ->published()
            ->latestFirst()
            ->offset($offset)
            ->limit($limit + 1)
            ->get([...self::CARD_COLUMNS, DB::raw('LEFT(deskripsi, 800) AS deskripsi')]);

        return response()->json([
            'items' => PostCardResource::collection($posts->take($limit))->resolve(),
            'hasMore' => $posts->count() > $limit,
        ]);
    }

    /** {id} = id post, md5(id) dari tautan website lama, atau kosong (cari lewat slug). */
    public function show(Request $request, string $slug, ?string $id = null): Response|RedirectResponse
    {
        [$post, $legacyKey] = $this->findPublishedPost($slug, $id, ['album:id,nama,status', 'album.items']);

        if ($post === null) {
            $this->notFound('Berita tidak ditemukan', 'Berita yang Anda cari tidak tersedia atau belum dipublikasikan.');
        }

        if ($legacyKey || ! $post->isNews()) {
            return redirect(PostCardResource::urlFor($post), 301);
        }

        if ($this->isFirstView($request, 'post:'.$post->id_post)) {
            Post::query()->whereKey($post->id_post)->toBase()->increment('hits');
            $post->hits = (int) $post->hits + 1;
        }

        $related = Post::query()
            ->news()
            ->published()
            ->where('kategori', $post->kategori)
            ->whereKeyNot($post->id_post)
            ->latestFirst()
            ->limit(4)
            ->get([...self::CARD_COLUMNS, DB::raw('LEFT(deskripsi, 800) AS deskripsi')]);

        return Inertia::render('site/news/show', [
            'seo' => Seo::forPost($post),
            'post' => PostResource::make($post)->resolve(),
            'related' => PostCardResource::collection($related)->resolve(),
        ]);
    }
}
