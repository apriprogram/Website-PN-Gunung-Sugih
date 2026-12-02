<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Album;
use App\Models\GalleryItem;
use App\Support\LegacyText;
use App\Support\SiteCache;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

/** Unggah foto ke album galeri dan hapus album beserta daftar fotonya. File foto tidak dihapus dari disk. */
final class GalleryService
{
    public const IMAGE_FOLDER = 'galeri';

    public function __construct(private readonly MediaStorage $media)
    {
    }

    /**
     * Simpan semua file lalu catat barisnya dalam satu transaksi.
     * Bila pencatatan gagal, file yang baru diunggah dihapus lagi agar tidak menjadi sampah.
     *
     * @param  list<UploadedFile>  $images
     * @return list<GalleryItem>
     */
    public function addImages(Album $album, array $images, ?int $authorId): array
    {
        // Kolom tb_media.image hanya 100 karakter: prefix dibatasi agar nama file tetap muat.
        $prefix = Str::limit(Str::slug($album->nama), 40, '');
        $stored = [];

        try {
            foreach ($images as $image) {
                $stored[] = ['file' => $image, 'name' => $this->media->store($image, self::IMAGE_FOLDER, $prefix)];
            }

            $items = DB::transaction(function () use ($album, $stored, $authorId): array {
                $now = now();

                return array_map(static fn (array $entry): GalleryItem => GalleryItem::query()->create([
                    'group' => $album->id,
                    'title' => self::titleFrom($entry['file']),
                    'image' => $entry['name'],
                    'date_upload' => $now,
                    'author' => $authorId,
                    'link' => '',
                ]), $stored);
            });
        } catch (Throwable $exception) {
            foreach ($stored as $entry) {
                $this->media->delete(self::IMAGE_FOLDER, $entry['name']);
            }
            throw $exception;
        }

        // Event model sudah mengosongkan cache di dalam transaksi; ulangi setelah commit agar
        // permintaan yang berjalan bersamaan tidak menyimpan data sebelum commit ke cache.
        SiteCache::flush();

        return $items;
    }

    /** Hapus album dan baris fotonya (tb_media). File foto tetap di server media sebagai arsip. */
    public function deleteAlbum(Album $album): int
    {
        $deleted = DB::transaction(function () use ($album): int {
            // Penghapusan massal lewat query builder tidak memicu event model.
            $deleted = GalleryItem::query()->where('group', $album->id)->delete();
            $album->delete();

            return $deleted;
        });

        SiteCache::flush();

        return $deleted;
    }

    /**
     * Judul awal foto dari nama file asli, mis. "apel-pagi_2026.jpg" → "apel pagi 2026".
     * Kolom tb_media.title ber-charset latin1: karakter di luar jangkauan diganti padanan ASCII atau dibuang.
     */
    private static function titleFrom(UploadedFile $file): string
    {
        $name = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $name = LegacyText::transliterate($name, LegacyText::LATIN1);
        $title = trim((string) preg_replace('/[\s_\-]+/u', ' ', $name));

        return Str::limit($title !== '' ? $title : 'Foto', 100, '');
    }
}
