<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Media;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Media\GalleryItemStoreRequest;
use App\Http\Requests\Admin\Media\GalleryItemUpdateRequest;
use App\Models\Album;
use App\Models\GalleryItem;
use App\Services\ActivityLogger;
use App\Services\GalleryService;
use Illuminate\Http\RedirectResponse;

/** Foto di dalam album galeri (`tb_media`). Semua aksi kembali ke halaman ubah album. */
class GalleryItemController extends Controller
{
    public function __construct(private readonly GalleryService $gallery)
    {
    }

    public function store(GalleryItemStoreRequest $request, Album $album): RedirectResponse
    {
        $authorId = $request->user()?->getAuthIdentifier();
        $items = $this->gallery->addImages($album, $request->images(), $authorId === null ? null : (int) $authorId);

        foreach ($items as $item) {
            ActivityLogger::log('media', $item->id_media, "unggah foto album {$album->nama}: {$item->image}");
        }

        return back()->with('success', count($items).' foto berhasil diunggah.');
    }

    public function update(GalleryItemUpdateRequest $request, Album $album, GalleryItem $item): RedirectResponse
    {
        $item->update([
            'title' => trim((string) $request->validated('title')),
            'description' => $request->validated('description'),
            'link' => trim((string) $request->validated('link')),
        ]);

        ActivityLogger::log('media', $item->id_media, "ubah keterangan foto album {$album->nama}: {$item->image}");

        return back()->with('success', 'Keterangan foto berhasil diperbarui.');
    }

    /** Hapus baris foto saja; file tetap di server media sebagai arsip. */
    public function destroy(Album $album, GalleryItem $item): RedirectResponse
    {
        $item->delete();

        ActivityLogger::log('media', $item->id_media, "hapus foto album {$album->nama}: {$item->image}");

        return back()->with('success', 'Foto berhasil dihapus dari album.');
    }
}
