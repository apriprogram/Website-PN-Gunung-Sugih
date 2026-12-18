<?php

declare(strict_types=1);

namespace App\Services;

use App\Support\ContentHtml;
use App\Models\Album;
use App\Models\GalleryItem;
use App\Support\SiteCache;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Kartu aplikasi layanan di hero beranda (e-Court, SIPP, …) tanpa tabel baru: baris `tb_media` di album khusus
 * berposisi `aplikasi_layanan`. Kolom dipakai ulang: title = nama, link = tautan, description = kelas ikon
 * Font Awesome, id_post = urutan. Saat pertama dibuka di admin, diisi dari config/pngs.php (quick_links).
 */
final class QuickLinkService
{
    public const ALBUM_POSITION = 'aplikasi_layanan';

    private const CACHE_KEY = 'site:quick-links:v2'; // v2: URL kini lewat ContentHtml::rewriteUrl (cache lama dilewati)

    public const DEFAULT_ICON = 'fa-solid fa-circle-check';

    public function album(): Album
    {
        return Album::query()->firstOrCreate(
            ['position' => self::ALBUM_POSITION],
            ['nama' => 'Aplikasi Layanan (hero beranda)', 'status' => 0, 'effect' => '0', 'sort' => 0],
        );
    }

    /** @return Collection<int, GalleryItem> */
    public function items(): Collection
    {
        $album = Album::query()->where('position', self::ALBUM_POSITION)->first();

        return $album === null
            ? new Collection()
            : GalleryItem::query()->where('group', $album->id)->orderBy('id_post')->orderBy('id_media')->get();
    }

    /** Isi awal dari config agar admin langsung melihat daftar yang sedang tampil. */
    public function seedDefaults(): void
    {
        if (Album::query()->where('position', self::ALBUM_POSITION)->exists()) {
            return;
        }

        DB::transaction(function (): void {
            $album = $this->album();
            foreach (array_values((array) config('pngs.quick_links')) as $index => $link) {
                GalleryItem::query()->create([
                    'group' => $album->id,
                    'title' => $link['label'],
                    'link' => $link['url'],
                    'description' => $link['icon'] ?? self::DEFAULT_ICON,
                    'id_post' => $index + 1,
                    'date_upload' => now(),
                ]);
            }
        });
        $this->forget();
    }

    /** @param array{title: string, icon: string, link: string, sort: int} $data */
    public function create(array $data, ?int $authorId): GalleryItem
    {
        $item = GalleryItem::query()->create([
            'group' => $this->album()->id,
            'title' => $data['title'],
            'description' => $data['icon'],
            'link' => $data['link'],
            'id_post' => $data['sort'],
            'date_upload' => now(),
            'author' => $authorId,
        ]);
        $this->forget();

        return $item;
    }

    /** @param array{title: string, icon: string, link: string, sort: int} $data */
    public function update(GalleryItem $item, array $data): void
    {
        $item->update(['title' => $data['title'], 'description' => $data['icon'], 'link' => $data['link'], 'id_post' => $data['sort']]);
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

    /** @return list<array{label: string, url: string, icon: string}> */
    public function forSite(): array
    {
        return Cache::remember(self::CACHE_KEY, 3600, function (): array {
            $items = $this->items();
            if ($items->isEmpty()) {
                return array_values((array) config('pngs.quick_links'));
            }

            return $items->map(static fn (GalleryItem $item): array => [
                'label' => (string) $item->title,
                'url' => ContentHtml::rewriteUrl((string) $item->link),
                'icon' => $item->description ?: self::DEFAULT_ICON,
            ])->values()->all();
        });
    }

    private function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
        SiteCache::flush();
    }
}
