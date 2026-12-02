<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Concerns\RendersNotFound;
use App\Http\Resources\Site\AlbumResource;
use App\Http\Resources\Site\GalleryItemResource;
use App\Models\Album;
use Inertia\Inertia;
use Inertia\Response;

/** Galeri foto: album tampil (status 1) dan isi album. */
class GalleryController extends Controller
{
    use RendersNotFound;

    public function index(): Response
    {
        $albums = Album::query()
            ->visible()
            ->has('items')
            ->withCount('items')
            ->with('cover')
            ->orderByDesc('id')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('site/gallery/index', [
            'albums' => AlbumResource::collection($albums),
        ]);
    }

    public function show(int $album, ?string $slug = null): Response
    {
        $model = Album::query()->visible()->find($album, ['id', 'nama', 'status']);
        if ($model === null) {
            $this->notFound('Album tidak ditemukan', 'Album yang Anda cari tidak tersedia atau sedang disembunyikan.');
        }

        $items = $model->items()
            ->select(['id_media', 'group', 'title', 'image', 'description', 'link', 'date_upload'])
            ->paginate(24)
            ->withQueryString();

        return Inertia::render('site/gallery/show', [
            'album' => ['id' => $model->id, 'name' => $model->nama, 'url' => route('gallery.show', ['album' => $model->id, 'slug' => $model->slug()], false)],
            'items' => GalleryItemResource::collection($items),
        ]);
    }
}
