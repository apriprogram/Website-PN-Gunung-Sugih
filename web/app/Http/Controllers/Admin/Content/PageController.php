<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Content;

use App\Enums\PublishStatus;
use App\Http\Controllers\Admin\Content\Concerns\ReturnsToIndexPage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Content\PageFileRequest;
use App\Http\Requests\Admin\Content\PageRequest;
use App\Http\Resources\Admin\PageResource;
use App\Models\Page;
use App\Services\ActivityLogger;
use App\Services\PageService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Halaman statis (`tb_pages`). Lampiran dokumen dikelola PageFileController di halaman ubah. */
class PageController extends Controller
{
    use ReturnsToIndexPage;

    /** @var array<string, array{0: string, 1: string, 2: 'asc'|'desc'}> Urutan tabel halaman; kunci pertama = bawaan. */
    private const SORTS = [
        'updated' => ['Terakhir diubah', 'last_update', 'desc'],
        'newest' => ['Tanggal dibuat terbaru', 'date_post', 'desc'],
        'oldest' => ['Tanggal dibuat terlama', 'date_post', 'asc'],
        'title_asc' => ['Judul A–Z', 'judul', 'asc'],
        'title_desc' => ['Judul Z–A', 'judul', 'desc'],
        'hits' => ['Paling banyak dilihat', 'hits', 'desc'],
    ];

    private const MENU_COLUMNS = 'menus:id,menu_name,menu_data,menu_status';

    public function __construct(private readonly PageService $pages) {}

    public function index(Request $request): Response
    {
        $filters = $this->filters($request->query());

        $pages = $this->filtered($filters)
            ->select(['id_pages', 'judul', 'status', 'hits', 'date_post', 'last_update'])
            ->selectRaw(self::FIRST_IMAGE_SQL)
            ->with(self::MENU_COLUMNS)
            ->withCount('files')
            ->orderBy(self::SORTS[$filters['sort']][1], self::SORTS[$filters['sort']][2])
            ->orderBy('id_pages', self::SORTS[$filters['sort']][2])
            ->paginate((int) $filters['per_page'])
            ->withQueryString();

        $totals = Page::query()
            ->selectRaw('status, COUNT(*) AS total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return Inertia::render('admin/content/pages/index', [
            'pages' => PageResource::collection($pages),
            'filters' => $filters,
            'sortOptions' => self::sortOptions(self::SORTS),
            'perPageOptions' => self::PER_PAGE_OPTIONS,
            'counts' => [
                'all' => (int) $totals->sum(),
                '1' => (int) ($totals[PublishStatus::Publish->value] ?? 0),
                '0' => (int) $totals->except([PublishStatus::Publish->value])->sum(),
            ],
        ]);
    }

    public function show(Page $page): PageResource
    {
        return PageResource::make($page->load(['files', self::MENU_COLUMNS, 'writer:id_user,username,full_name']));
    }

    public function create(): Response
    {
        return Inertia::render('admin/content/pages/form', [
            'page' => null,
            'maxFiles' => PageFileRequest::MAX_FILES,
        ]);
    }

    public function store(PageRequest $request): RedirectResponse
    {
        $page = $this->pages->create($request->validated(), (int) $request->user()?->getAuthIdentifier());

        ActivityLogger::log('pages', $page->id_pages, "tambah halaman: {$page->judul}");

        return to_route('admin.pages.edit', $page)->with('success', 'Halaman berhasil ditambahkan. Anda dapat melampirkan dokumen di bawah.');
    }

    public function edit(Page $page): Response
    {
        return Inertia::render('admin/content/pages/form', [
            'page' => PageResource::make($page->load(['files', self::MENU_COLUMNS]))->resolve(),
            'maxFiles' => PageFileRequest::MAX_FILES,
        ]);
    }

    public function update(PageRequest $request, Page $page): RedirectResponse
    {
        $this->pages->update($page, $request->validated(), (int) $request->user()?->getAuthIdentifier());

        ActivityLogger::log('pages', $page->id_pages, "ubah halaman: {$page->judul}");

        return to_route('admin.pages.index')->with('success', 'Halaman berhasil diperbarui.');
    }

    public function toggleStatus(Page $page): RedirectResponse
    {
        $this->pages->toggleStatus($page);
        $published = $page->status === PublishStatus::Publish->value;

        ActivityLogger::log('pages', $page->id_pages, ($published ? 'terbitkan' : 'jadikan draf')." halaman: {$page->judul}");

        return $this->backToList()->with('success', $published ? 'Halaman berhasil diterbitkan.' : 'Halaman dijadikan draf.');
    }

    public function destroy(Page $page): RedirectResponse
    {
        $title = $page->judul;
        $blockingMenus = $this->pages->deleteUnlessLinked($page);

        if ($blockingMenus !== []) {
            return back()->with('error', 'Halaman tidak dihapus karena masih ditautkan dari menu aktif: '
                .implode(', ', $blockingMenus).'. Ubah atau nonaktifkan menu tersebut di Menu Navigasi terlebih dahulu.');
        }

        ActivityLogger::log('pages', $page->id_pages, "hapus halaman: {$title}");

        return $this->backToList()->with('success', 'Halaman berhasil dihapus.');
    }

    /**
     * @param array<string, mixed> $query
     * @return array{q: string, status: string, sort: string, per_page: string}
     */
    private function filters(array $query): array
    {
        return [
            'q' => self::queryString($query, 'q'),
            'status' => self::queryString($query, 'status'),
            'sort' => self::sortKey($query, self::SORTS),
            'per_page' => (string) self::perPage($query),
        ];
    }

    /**
     * @param array{q: string, status: string, sort: string, per_page: string} $filters
     * @return Builder<Page>
     */
    private function filtered(array $filters): Builder
    {
        $status = ctype_digit($filters['status']) ? PublishStatus::tryFrom((int) $filters['status']) : null;

        return Page::query()
            ->search($filters['q'])
            ->when($status !== null, static fn ($q) => $q->where('status', $status->value));
    }

    private function backToList(): RedirectResponse
    {
        return $this->backToIndex(
            'admin.pages.index',
            fn (array $query): int => $this->filtered($this->filters($query))->count(),
        );
    }
}
