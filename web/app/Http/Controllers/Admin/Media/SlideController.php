<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Media;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Media\SlideReorderRequest;
use App\Http\Requests\Admin\Media\SlideRequest;
use App\Http\Resources\Admin\SlideResource;
use App\Models\Slide;
use App\Services\ActivityLogger;
use App\Services\SlideService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Slide hero beranda (`slideshow`). Jumlahnya sedikit, jadi index menampilkan semua tanpa paginasi. */
class SlideController extends Controller
{
    public function __construct(private readonly SlideService $slides)
    {
    }

    public function index(): Response
    {
        return Inertia::render('admin/media/slides/index', [
            'slides' => SlideResource::collection(Slide::query()->ordered()->get())->resolve(),
        ]);
    }

    public function show(Slide $slide): SlideResource
    {
        return SlideResource::make($slide);
    }

    public function create(): Response
    {
        return Inertia::render('admin/media/slides/form', [
            'slide' => null,
            'nextSort' => (int) Slide::query()->max('sort') + 1,
        ]);
    }

    public function store(SlideRequest $request): RedirectResponse
    {
        /** @var \Illuminate\Http\UploadedFile $image */
        $image = $request->file('image');
        $slide = $this->slides->create($request->safe()->except('image'), $image, $this->userId($request));

        ActivityLogger::log('slideshow', $slide->id, "tambah slide: {$slide->judul}");

        return to_route('admin.slides.index')->with('success', 'Slide berhasil ditambahkan.');
    }

    public function edit(Slide $slide): Response
    {
        return Inertia::render('admin/media/slides/form', [
            'slide' => SlideResource::make($slide)->resolve(),
            'nextSort' => null,
        ]);
    }

    public function update(SlideRequest $request, Slide $slide): RedirectResponse
    {
        $this->slides->update($slide, $request->safe()->except('image'), $request->file('image'), $this->userId($request));

        ActivityLogger::log('slideshow', $slide->id, "ubah slide: {$slide->judul}");

        return to_route('admin.slides.index')->with('success', 'Slide berhasil diperbarui.');
    }

    public function reorder(SlideReorderRequest $request): RedirectResponse
    {
        $total = $this->slides->reorder($request->ids());

        ActivityLogger::log('slideshow', 0, "urutkan slide beranda ({$total} slide)");

        return back()->with('success', 'Urutan slide berhasil disimpan.');
    }

    public function destroy(Slide $slide): RedirectResponse
    {
        $title = $slide->judul;
        $slide->delete();

        ActivityLogger::log('slideshow', $slide->id, "hapus slide: {$title}");

        return back()->with('success', 'Slide berhasil dihapus.');
    }

    private function userId(SlideRequest $request): ?int
    {
        $id = $request->user()?->getAuthIdentifier();

        return $id === null ? null : (int) $id;
    }
}
