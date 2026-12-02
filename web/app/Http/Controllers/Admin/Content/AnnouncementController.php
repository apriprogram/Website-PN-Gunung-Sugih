<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Content;

use App\Enums\PostCategory;
use App\Enums\PublishStatus;
use App\Http\Controllers\Admin\Content\Concerns\ReturnsToIndexPage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Content\AnnouncementRequest;
use App\Http\Resources\Admin\AnnouncementResource;
use App\Models\Post;
use App\Services\ActivityLogger;
use App\Services\PostService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pengumuman (`tb_post` kategori 4–11; data lama bisa tanpa kategori). Lampiran di `uploads/publikasi`.
 * Filter kategori `none` = data lama tanpa kategori yang dikenal.
 */
class AnnouncementController extends Controller
{
    use ReturnsToIndexPage;

    public const NO_CATEGORY = 'none';

    private const INDEX_COLUMNS = ['id_post', 'title', 'title_slug', 'kategori', 'image', 'date_post', 'last_update', 'status', 'hits'];

    public function __construct(private readonly PostService $posts) {}

    public function index(Request $request): Response
    {
        $filters = $this->filters($request->query());

        [, $column, $direction] = self::POST_SORTS[$filters['sort']];
        $announcements = $this->filtered($filters)
            ->select(self::INDEX_COLUMNS)
            ->selectRaw(self::FIRST_IMAGE_SQL)
            ->orderBy($column, $direction)
            ->orderBy('id_post', $direction)
            ->paginate((int) $filters['per_page'])
            ->withQueryString();

        $totals = Post::query()
            ->announcements()
            ->selectRaw('kategori, COUNT(*) AS total')
            ->groupBy('kategori')
            ->pluck('total', 'kategori');

        $counts = ['all' => (int) $totals->sum()];
        $categorized = 0;
        foreach (PostCategory::announcementCases() as $case) {
            $counts[(string) $case->value] = (int) ($totals[$case->value] ?? 0);
            $categorized += $counts[(string) $case->value];
        }
        $counts[self::NO_CATEGORY] = $counts['all'] - $categorized;

        return Inertia::render('admin/content/announcements/index', [
            'announcements' => AnnouncementResource::collection($announcements),
            'filters' => $filters,
            'categoryOptions' => PostCategory::announcementOptions(),
            'statusOptions' => PublishStatus::options(),
            'sortOptions' => self::sortOptions(self::POST_SORTS),
            'perPageOptions' => self::PER_PAGE_OPTIONS,
            'counts' => $counts,
        ]);
    }

    public function show(Post $announcement): AnnouncementResource
    {
        $this->ensureAnnouncement($announcement);

        return AnnouncementResource::make($announcement->load('writer:id_user,username,full_name'));
    }

    public function create(): Response
    {
        return Inertia::render('admin/content/announcements/form', [
            'announcement' => null,
            'categoryOptions' => PostCategory::announcementOptions(),
        ]);
    }

    public function store(AnnouncementRequest $request): RedirectResponse
    {
        $announcement = $this->posts->create(
            $request->safe()->except('attachment'),
            $request->file('attachment'),
            (int) $request->user()?->getAuthIdentifier(),
        );

        ActivityLogger::log('pengumuman', $announcement->id_post, "tambah pengumuman: {$announcement->title}");

        return to_route('admin.announcements.index')->with('success', 'Pengumuman berhasil ditambahkan.');
    }

    public function edit(Post $announcement): Response
    {
        $this->ensureAnnouncement($announcement);

        return Inertia::render('admin/content/announcements/form', [
            'announcement' => AnnouncementResource::make($announcement)->resolve(),
            'categoryOptions' => PostCategory::announcementOptions(),
        ]);
    }

    public function update(AnnouncementRequest $request, Post $announcement): RedirectResponse
    {
        $this->ensureAnnouncement($announcement);

        $this->posts->update(
            $announcement,
            $request->safe()->except('attachment'),
            $request->file('attachment'),
            (int) $request->user()?->getAuthIdentifier(),
        );

        ActivityLogger::log('pengumuman', $announcement->id_post, "ubah pengumuman: {$announcement->title}");

        return to_route('admin.announcements.index')->with('success', 'Pengumuman berhasil diperbarui.');
    }

    public function toggleStatus(Post $announcement): RedirectResponse
    {
        $this->ensureAnnouncement($announcement);

        $this->posts->toggleStatus($announcement);
        $published = $announcement->status === PublishStatus::Publish->value;

        ActivityLogger::log(
            'pengumuman',
            $announcement->id_post,
            ($published ? 'terbitkan' : 'jadikan draf')." pengumuman: {$announcement->title}",
        );

        return $this->backToList()->with('success', $published ? 'Pengumuman berhasil diterbitkan.' : 'Pengumuman dijadikan draf.');
    }

    public function destroy(Post $announcement): RedirectResponse
    {
        $this->ensureAnnouncement($announcement);

        $title = $announcement->title;
        $announcement->delete();

        ActivityLogger::log('pengumuman', $announcement->id_post, "hapus pengumuman: {$title}");

        return $this->backToList()->with('success', 'Pengumuman berhasil dihapus.');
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
        $knownValues = array_map(static fn (PostCategory $case): int => $case->value, PostCategory::cases());

        return Post::query()
            ->announcements()
            ->search($filters['q'])
            ->when($category !== null && ! $category->isNews(), static fn ($q) => $q->where('kategori', $category->value))
            ->when($filters['category'] === self::NO_CATEGORY, static fn ($q) => $q->where(
                static fn (Builder $inner) => $inner->whereNull('kategori')->orWhereNotIn('kategori', $knownValues),
            ))
            ->when($status !== null, static fn ($q) => $q->where('status', $status->value));
    }

    private function backToList(): RedirectResponse
    {
        return $this->backToIndex(
            'admin.announcements.index',
            fn (array $query): int => $this->filtered($this->filters($query))->count(),
        );
    }

    /** Rute ini hanya untuk pengumuman; berita/artikel dikelola PostController. */
    private function ensureAnnouncement(Post $post): void
    {
        abort_if($post->isNews(), 404);
    }
}
