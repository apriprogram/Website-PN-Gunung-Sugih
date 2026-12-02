<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Media;

use App\Enums\VideoStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Media\VideoRequest;
use App\Http\Resources\Admin\VideoResource;
use App\Models\Video;
use App\Services\ActivityLogger;
use App\Support\LegacyText;
use App\Support\SiteCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

/**
 * MODUL CONTOH (referensi pola CRUD admin):
 * index = tabel + filter + paginasi, show = JSON untuk modal "Lihat data",
 * create/edit = halaman form, store/update/destroy = redirect + flash + log aktivitas.
 */
class VideoController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'status' => (string) $request->query('status', ''),
        ];

        // Tabel `video` ber-charset utf8 (3 byte): buang karakter di luar jangkauannya agar LIKE tidak error.
        $term = LegacyText::forSearch($filters['q'], LegacyText::UTF8MB3);

        $videos = Video::query()
            ->when($term !== '', static fn ($q) => $q->where('title', 'like', "%{$term}%"))
            ->when(VideoStatus::tryFrom($filters['status']) !== null, static fn ($q) => $q->where('status', $filters['status']))
            ->latestFirst()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('admin/media/videos/index', [
            'videos' => VideoResource::collection($videos),
            'filters' => $filters,
            'statusOptions' => VideoStatus::options(),
            'counts' => [
                'all' => Video::query()->count(),
                'Show' => Video::query()->where('status', VideoStatus::Show->value)->count(),
                'Hide' => Video::query()->where('status', VideoStatus::Hide->value)->count(),
            ],
        ]);
    }

    public function show(Video $video): VideoResource
    {
        return VideoResource::make($video);
    }

    public function create(): Response
    {
        return Inertia::render('admin/media/videos/form', [
            'video' => null,
            'statusOptions' => VideoStatus::options(),
        ]);
    }

    public function store(VideoRequest $request): RedirectResponse
    {
        $date = $request->validated('date');

        $video = Video::query()->create([
            ...Arr::except($request->validated(), 'date'),
            'date' => $date !== null ? Carbon::parse($date)->startOfDay() : now(),
            'entry_by' => (string) $request->user()?->getAuthIdentifier(),
            'entry_ip' => $request->ip(),
        ]);

        ActivityLogger::log('video', $video->id, "tambah video: {$video->title}");

        return to_route('admin.videos.index')->with('success', 'Video berhasil ditambahkan.');
    }

    public function edit(Video $video): Response
    {
        return Inertia::render('admin/media/videos/form', [
            'video' => VideoResource::make($video)->resolve(),
            'statusOptions' => VideoStatus::options(),
        ]);
    }

    /**
     * Kolom legacy `video.date` bertipe TIMESTAMP ... ON UPDATE CURRENT_TIMESTAMP: MySQL menimpanya dengan
     * waktu sekarang bila UPDATE tidak menyertakannya. Karena itu `date` SELALU ditulis eksplisit.
     */
    public function update(VideoRequest $request, Video $video): RedirectResponse
    {
        $original = (string) $video->getRawOriginal('date');
        $requested = $request->validated('date');
        $date = $requested === null || Carbon::parse($requested)->toDateString() === $video->date?->toDateString()
            ? $original
            : Carbon::parse($requested)->startOfDay()->toDateTimeString();

        $video->fill(Arr::except($request->validated(), 'date'));

        Video::query()->whereKey($video->getKey())->update([...$video->getDirty(), 'date' => $date]);
        $video->refresh();
        SiteCache::flush();

        ActivityLogger::log('video', $video->id, "ubah video: {$video->title}");

        return to_route('admin.videos.index')->with('success', 'Video berhasil diperbarui.');
    }

    public function destroy(Video $video): RedirectResponse
    {
        $title = $video->title;
        $video->delete();

        ActivityLogger::log('video', $video->id, "hapus video: {$title}");

        return back()->with('success', 'Video berhasil dihapus.');
    }
}
