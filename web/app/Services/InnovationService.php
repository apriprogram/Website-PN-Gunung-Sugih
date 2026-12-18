<?php

declare(strict_types=1);

namespace App\Services;

use App\Support\ContentHtml;
use App\Models\Album;
use App\Models\GalleryItem;
use App\Support\SiteCache;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

/**
 * Inovasi satker tanpa tabel baru: disimpan sebagai baris `tb_media` (gambar, judul, deskripsi, tautan) di album khusus
 * berposisi `inovasi_satker`. Album ini disembunyikan dari Galeri Foto (admin & website). Selama belum ada data,
 * website memakai daftar bawaan di config/pngs.php (innovations).
 */
final class InnovationService
{
    public const ALBUM_POSITION = 'inovasi_satker';

    private const IMAGE_FOLDER = 'galeri';

    private const CACHE_KEY = 'site:innovations:v2'; // v2: URL kini lewat ContentHtml::rewriteUrl (cache lama dilewati)

    public function __construct(private readonly MediaStorage $media) {}

    public function album(): Album
    {
        return Album::query()->firstOrCreate(
            ['position' => self::ALBUM_POSITION],
            // status 0: tidak pernah tampil sebagai album di halaman Galeri.
            ['nama' => 'Inovasi Satker', 'status' => 0, 'effect' => '0', 'sort' => 0],
        );
    }

    /** @return Collection<int, GalleryItem> */
    public function items(): Collection
    {
        $album = Album::query()->where('position', self::ALBUM_POSITION)->first();

        return $album === null
            ? new Collection()
            : GalleryItem::query()->where('group', $album->id)->orderBy('id_media')->get();
    }

    /** Isi awal dari config (tanpa gambar) saat admin pertama kali membuka menu Inovasi Satker. */
    public function seedDefaults(): void
    {
        if (Album::query()->where('position', self::ALBUM_POSITION)->exists()) {
            return;
        }

        $album = $this->album();
        foreach ((array) config('pngs.innovations') as $item) {
            GalleryItem::query()->create([
                'group' => $album->id,
                'title' => $item['label'],
                'description' => $item['description'] ?? '',
                'link' => $item['url'],
                'date_upload' => now(),
            ]);
        }
        $this->forget();
    }

    /** @param array{title: string, description: ?string, link: string} $data */
    public function create(array $data, ?UploadedFile $image, ?int $authorId): GalleryItem
    {
        $item = GalleryItem::query()->create([
            'group' => $this->album()->id,
            'title' => $data['title'],
            'description' => $data['description'] ?? '',
            'link' => $data['link'],
            'image' => $image !== null ? $this->media->store($image, self::IMAGE_FOLDER, 'inovasi') : null,
            'date_upload' => now(),
            'author' => $authorId,
        ]);
        $this->forget();

        return $item;
    }

    /** @param array{title: string, description: ?string, link: string} $data */
    public function update(GalleryItem $item, array $data, ?UploadedFile $image, bool $removeImage): void
    {
        $attributes = ['title' => $data['title'], 'description' => $data['description'] ?? '', 'link' => $data['link']];

        // File lama tidak dihapus dari server media (arsip), sama seperti modul lain.
        if ($image !== null) {
            $attributes['image'] = $this->media->store($image, self::IMAGE_FOLDER, 'inovasi');
        } elseif ($removeImage) {
            $attributes['image'] = null;
        }

        $item->update($attributes);
        $this->forget();
    }

    public function delete(GalleryItem $item): void
    {
        $item->delete();
        $this->forget();
    }

    public function belongs(GalleryItem $item): bool
    {
        return Album::query()->whereKey($item->group)->where('position', self::ALBUM_POSITION)->exists();
    }

    /**
     * Data kartu inovasi untuk website (prop `site.innovations`).
     *
     * @return list<array{label: string, description: ?string, url: string, image: ?string}>
     */
    public function forSite(): array
    {
        return Cache::remember(self::CACHE_KEY, 3600, function (): array {
            $items = $this->items();
            if ($items->isEmpty()) {
                return array_map(static fn (array $item): array => [...$item, 'image' => null], (array) config('pngs.innovations'));
            }

            return $items->map(static fn (GalleryItem $item): array => [
                'label' => (string) $item->title,
                'description' => $item->description ?: null,
                'url' => ContentHtml::rewriteUrl((string) $item->link),
                'image' => $item->image ? $item->imageUrl() : null,
            ])->values()->all();
        });
    }

    private function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
        SiteCache::flush();
    }
}
