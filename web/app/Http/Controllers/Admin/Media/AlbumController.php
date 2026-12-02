<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Media;

use App\Enums\AlbumEffect;
use App\Enums\AlbumPosition;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Media\AlbumRequest;
use App\Http\Resources\Admin\AlbumResource;
use App\Http\Resources\Admin\GalleryItemResource;
use App\Models\Album;
use App\Services\ActivityLogger;
use App\Services\GalleryService;
use App\Support\LegacyText;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Album galeri foto (`group`). Foto di dalamnya dikelola di halaman ubah album (GalleryItemController). */
class AlbumController extends Controller
{
    /** Jumlah foto contoh di modal "Lihat data". */
    private const PREVIEW_ITEMS = 8;

    public function __construct(private readonly GalleryService $gallery)
    {
    }

    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'status' => (string) $request->query('status', ''),
        ];

        // Tabel `group` ber-charset utf8mb3: buang karakter di luar jangkauan agar LIKE tidak error.
        $term = LegacyText::forSearch($filters['q'], LegacyText::UTF8MB3);

        $albums = Album::query()
            ->gallery()
            ->with('cover')
            ->withCount('items')
            ->when($term !== '', static fn ($q) => $q->where('nama', 'like', "%{$term}%"))
            ->when(in_array($filters['status'], ['0', '1'], true), static fn ($q) => $q->where('status', (int) $filters['status']))
            ->ordered()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('admin/media/albums/index', [
            'albums' => AlbumResource::collection($albums),
            'filters' => $filters,
            'counts' => [
                'all' => Album::query()->gallery()->count(),
                '1' => Album::query()->gallery()->where('status', 1)->count(),
                '0' => Album::query()->gallery()->where('status', 0)->count(),
            ],
        ]);
    }

    public function show(Album $album): AlbumResource
    {
        return AlbumResource::make(
            $album->load(['cover', 'items' => static fn ($q) => $q->limit(self::PREVIEW_ITEMS)])->loadCount('items'),
        );
    }

    public function create(): Response
    {
        return Inertia::render('admin/media/albums/form', [
            'album' => null,
            'items' => [],
            ...$this->formOptions(),
        ]);
    }

    public function store(AlbumRequest $request): RedirectResponse
    {
        $album = Album::query()->create($request->albumAttributes());

        ActivityLogger::log('album', $album->id, "tambah album: {$album->nama}");

        // Lanjut ke halaman ubah agar foto bisa langsung diunggah.
        return to_route('admin.albums.edit', $album)->with('success', 'Album berhasil dibuat. Silakan unggah foto.');
    }

    public function edit(Album $album): Response
    {
        $album->loadCount('items');

        return Inertia::render('admin/media/albums/form', [
            'album' => AlbumResource::make($album)->resolve(),
            'items' => GalleryItemResource::collection($album->items()->get())->resolve(),
            ...$this->formOptions(),
        ]);
    }

    public function update(AlbumRequest $request, Album $album): RedirectResponse
    {
        $album->update($request->albumAttributes());

        ActivityLogger::log('album', $album->id, "ubah album: {$album->nama}");

        return to_route('admin.albums.index')->with('success', 'Album berhasil diperbarui.');
    }

    public function destroy(Album $album): RedirectResponse
    {
        $name = $album->nama;
        $photos = $this->gallery->deleteAlbum($album);

        ActivityLogger::log('album', $album->id, "hapus album: {$name} ({$photos} foto)");

        return back()->with('success', 'Album beserta daftar fotonya berhasil dihapus.');
    }

    /** @return array<string, mixed> */
    private function formOptions(): array
    {
        return [
            'positionOptions' => AlbumPosition::options(),
            'effectOptions' => AlbumEffect::options(),
        ];
    }
}
