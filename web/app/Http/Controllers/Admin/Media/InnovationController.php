<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Media;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Media\InnovationRequest;
use App\Models\GalleryItem;
use App\Services\ActivityLogger;
use App\Services\InnovationService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Kelola kartu "Inovasi Satker" di beranda (lihat InnovationService untuk penyimpanannya). */
class InnovationController extends Controller
{
    public function __construct(private readonly InnovationService $innovations) {}

    public function index(): Response
    {
        $this->innovations->seedDefaults();

        return Inertia::render('admin/media/innovations/index', [
            'innovations' => $this->innovations->items()->map(static fn (GalleryItem $item): array => [
                'id' => $item->id_media,
                'title' => (string) $item->title,
                'description' => $item->description ?: null,
                'link' => (string) $item->link,
                'image' => $item->image ?: null,
                'imageUrl' => $item->image ? $item->imageUrl() : null,
            ])->values(),
            'usingDefaults' => $this->innovations->items()->isEmpty(),
            'defaults' => config('pngs.innovations'),
        ]);
    }

    public function store(InnovationRequest $request): RedirectResponse
    {
        $authorId = $request->user()?->getAuthIdentifier();
        $item = $this->innovations->create($request->innovation(), $request->file('image'), $authorId === null ? null : (int) $authorId);

        ActivityLogger::log('innovations', $item->id_media, "tambah inovasi: {$item->title}");

        return back()->with('success', 'Inovasi berhasil ditambahkan.');
    }

    public function update(InnovationRequest $request, GalleryItem $innovation): RedirectResponse
    {
        abort_unless($this->innovations->belongs($innovation), 404);

        $this->innovations->update($innovation, $request->innovation(), $request->file('image'), $request->boolean('remove_image'));

        ActivityLogger::log('innovations', $innovation->id_media, "ubah inovasi: {$innovation->title}");

        return back()->with('success', 'Inovasi berhasil diperbarui.');
    }

    public function destroy(GalleryItem $innovation): RedirectResponse
    {
        abort_unless($this->innovations->belongs($innovation), 404);

        $title = $innovation->title;
        $this->innovations->delete($innovation);

        ActivityLogger::log('innovations', $innovation->id_media, "hapus inovasi: {$title}");

        return back()->with('success', 'Inovasi berhasil dihapus.');
    }
}
