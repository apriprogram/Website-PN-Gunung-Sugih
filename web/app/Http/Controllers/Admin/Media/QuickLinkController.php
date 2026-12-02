<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Media;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Media\QuickLinkRequest;
use App\Models\GalleryItem;
use App\Services\ActivityLogger;
use App\Services\QuickLinkService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Kelola kartu aplikasi layanan di hero beranda (ikon, nama, tautan, urutan). */
class QuickLinkController extends Controller
{
    public function __construct(private readonly QuickLinkService $links) {}

    public function index(): Response
    {
        $this->links->seedDefaults();

        return Inertia::render('admin/media/quick-links/index', [
            'links' => $this->links->items()->map(static fn (GalleryItem $item): array => [
                'id' => $item->id_media,
                'title' => (string) $item->title,
                'icon' => $item->description ?: QuickLinkService::DEFAULT_ICON,
                'link' => (string) $item->link,
                'sort' => (int) $item->id_post,
            ])->values(),
        ]);
    }

    public function store(QuickLinkRequest $request): RedirectResponse
    {
        $authorId = $request->user()?->getAuthIdentifier();
        $item = $this->links->create($request->quickLink(), $authorId === null ? null : (int) $authorId);

        ActivityLogger::log('quick-links', $item->id_media, "tambah aplikasi layanan: {$item->title}");

        return back()->with('success', 'Aplikasi layanan berhasil ditambahkan.');
    }

    public function update(QuickLinkRequest $request, GalleryItem $quickLink): RedirectResponse
    {
        abort_unless($this->links->belongs($quickLink), 404);

        $this->links->update($quickLink, $request->quickLink());

        ActivityLogger::log('quick-links', $quickLink->id_media, "ubah aplikasi layanan: {$quickLink->title}");

        return back()->with('success', 'Aplikasi layanan berhasil diperbarui.');
    }

    public function destroy(GalleryItem $quickLink): RedirectResponse
    {
        abort_unless($this->links->belongs($quickLink), 404);

        $title = $quickLink->title;
        $this->links->delete($quickLink);

        ActivityLogger::log('quick-links', $quickLink->id_media, "hapus aplikasi layanan: {$title}");

        return back()->with('success', 'Aplikasi layanan berhasil dihapus.');
    }
}
