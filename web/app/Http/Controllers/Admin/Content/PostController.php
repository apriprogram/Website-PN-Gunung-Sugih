<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Content;

use App\Enums\PostCategory;
use App\Enums\PublishStatus;
use App\Http\Controllers\Admin\Content\Concerns\ReturnsToIndexPage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Content\PostRequest;
use App\Http\Resources\Admin\PostResource;
use App\Models\Post;
use App\Services\ActivityLogger;
use App\Services\PostService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Berita & artikel (`tb_post` kategori 1–2). Gambar utama di `uploads/terkini`. */
class PostController extends Controller
{
    use ReturnsToIndexPage;

    /** Kolom untuk tabel index (tanpa isi longtext). */
    private const INDEX_COLUMNS = ['id_post', 'title', 'title_slug', 'kategori', 'image', 'date_post', 'last_update', 'status', 'hits'];

    public function __construct(private readonly PostService $posts) {}

    public function index(Request $request): Response
    {
        $filters = $this->filters($request->query());

        [, $column, $direction] = self::POST_SORTS[$filters['sort']];
        $posts = $this->filtered($filters)
            ->select(self::INDEX_COLUMNS)
            ->orderBy($column, $direction)
            ->orderBy('id_post', $direction)
            ->paginate((int) $filters['per_page'])
            ->withQueryString();

        $totals = Post::query()
            ->news()
            ->selectRaw('kategori, COUNT(*) AS total')
            ->groupBy('kategori')
            ->pluck('total', 'kategori');

        $counts = ['all' => (int) $totals->sum()];
        foreach (PostCategory::newsCases() as $case) {
            $counts[(string) $case->value] = (int) ($totals[$case->value] ?? 0);
        }

        return Inertia::render('admin/content/posts/index', [
            'posts' => PostResource::collection($posts),
            'filters' => $filters,
            'categoryOptions' => PostCategory::newsOptions(),
            'statusOptions' => PublishStatus::options(),
            'sortOptions' => self::sortOptions(self::POST_SORTS),
            'perPageOptions' => self::PER_PAGE_OPTIONS,
            'counts' => $counts,
        ]);
    }

    public function show(Post $post): PostResource
    {
        $this->ensureNews($post);

        return PostResource::make($post->load('writer:id_user,username,full_name'));
    }

    public function create(): Response
    {
        return Inertia::render('admin/content/posts/form', [
            'post' => null,
            'categoryOptions' => PostCategory::newsOptions(),
        ]);
    }

    public function store(PostRequest $request): RedirectResponse
    {
        $post = $this->posts->create(
            $request->safe()->except('image'),
            $request->file('image'),
            (int) $request->user()?->getAuthIdentifier(),
        );

        ActivityLogger::log('post', $post->id_post, "tambah {$this->noun($post)}: {$post->title}");

        return to_route('admin.posts.index')->with('success', ucfirst($this->noun($post)).' berhasil ditambahkan.');
    }

    public function edit(Post $post): Response
    {
        $this->ensureNews($post);

        return Inertia::render('admin/content/posts/form', [
            'post' => PostResource::make($post)->resolve(),
            'categoryOptions' => PostCategory::newsOptions(),
        ]);
    }

    public function update(PostRequest $request, Post $post): RedirectResponse
    {
        $this->ensureNews($post);

        $this->posts->update(
            $post,
            $request->safe()->except('image'),
            $request->file('image'),
            (int) $request->user()?->getAuthIdentifier(),
        );

        ActivityLogger::log('post', $post->id_post, "ubah {$this->noun($post)}: {$post->title}");

        return to_route('admin.posts.index')->with('success', ucfirst($this->noun($post)).' berhasil diperbarui.');
    }

    public function toggleStatus(Post $post): RedirectResponse
    {
        $this->ensureNews($post);

        $this->posts->toggleStatus($post);
        $published = $post->status === PublishStatus::Publish->value;

        ActivityLogger::log('post', $post->id_post, ($published ? 'terbitkan ' : 'jadikan draf ')."{$this->noun($post)}: {$post->title}");

        return $this->backToList()->with('success', ucfirst($this->noun($post)).($published ? ' berhasil diterbitkan.' : ' dijadikan draf.'));
    }

    public function destroy(Post $post): RedirectResponse
    {
        $this->ensureNews($post);

        $title = $post->title;
        $noun = $this->noun($post);
        $post->delete();

        ActivityLogger::log('post', $post->id_post, "hapus {$noun}: {$title}");

        return $this->backToList()->with('success', ucfirst($noun).' berhasil dihapus.');
    }

    /**
     * @param array<string, mixed> $query
     * @return array{q: string, category: string, status: string, sort: string, per_page: string}
     */
    private function filters(array $query): array
    {
        return [
            'q' => self::queryString($query, 'q'),
            'category' => self::queryString($query, 'category'),
            'status' => self::queryString($query, 'status'),
            'sort' => self::sortKey($query, self::POST_SORTS),
            'per_page' => (string) self::perPage($query),
        ];
    }

    /**
     * @param array{q: string, category: string, status: string, sort: string, per_page: string} $filters
     * @return Builder<Post>
     */
    private function filtered(array $filters): Builder
    {
        $category = ctype_digit($filters['category']) ? PostCategory::tryFrom((int) $filters['category']) : null;
        $status = ctype_digit($filters['status']) ? PublishStatus::tryFrom((int) $filters['status']) : null;

        return Post::query()
            ->news()
            ->search($filters['q'])
            ->when($category?->isNews(), static fn ($q) => $q->where('kategori', $category->value))
            ->when($status !== null, static fn ($q) => $q->where('status', $status->value));
    }

    private function backToList(): RedirectResponse
    {
        return $this->backToIndex(
            'admin.posts.index',
            fn (array $query): int => $this->filtered($this->filters($query))->count(),
        );
    }

    /** Rute ini hanya untuk berita/artikel; pengumuman dikelola AnnouncementController. */
    private function ensureNews(Post $post): void
    {
        abort_unless($post->isNews(), 404);
    }

    private function noun(Post $post): string
    {
        return $post->kategori === PostCategory::Artikel->value ? 'artikel' : 'berita';
    }
}
