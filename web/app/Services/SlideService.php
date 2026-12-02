<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Slide;
use App\Support\SiteCache;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

/** Simpan slide hero beranda beserta gambarnya dan atur urutan tampil. */
final class SlideService
{
    public const IMAGE_FOLDER = 'slideshow';

    public function __construct(private readonly MediaStorage $media)
    {
    }

    /** @param array<string, mixed> $data Data tervalidasi tanpa `image`. */
    public function create(array $data, UploadedFile $image, ?int $userId): Slide
    {
        $attributes = $this->attributes($data, $userId);
        $attributes['sort'] ??= $this->nextSort();

        return $this->persist(new Slide(), $attributes, $image);
    }

    /**
     * Urutan kosong berarti "taruh di akhir" (sama seperti saat tambah).
     *
     * @param array<string, mixed> $data Data tervalidasi tanpa `image`.
     */
    public function update(Slide $slide, array $data, ?UploadedFile $image, ?int $userId): Slide
    {
        $attributes = $this->attributes($data, $userId);
        $attributes['sort'] ??= $this->nextSort($slide->id);

        return $this->persist($slide, $attributes, $image);
    }

    /**
     * `sort` = posisi (1, 2, 3, …). Slide yang tidak ikut dikirim ditempatkan di belakang.
     *
     * @param list<int> $ids
     */
    public function reorder(array $ids): int
    {
        $total = DB::transaction(function () use ($ids): int {
            $current = Slide::query()->ordered()->pluck('sort', 'id');

            $ordered = array_values(array_unique([
                ...array_filter($ids, static fn (int $id): bool => $current->has($id)),
                ...$current->keys()->map(static fn ($id): int => (int) $id)->all(),
            ]));

            foreach ($ordered as $index => $id) {
                if ($current->get($id) !== $index + 1) {
                    Slide::query()->whereKey($id)->update(['sort' => $index + 1]);
                }
            }

            return count($ordered);
        });

        // Penulisan lewat query builder tidak memicu event model; hero beranda harus langsung memakai urutan baru.
        SiteCache::flush();

        return $total;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data, ?int $userId): array
    {
        $text = static fn (string $key): ?string => isset($data[$key]) && trim((string) $data[$key]) !== '' ? trim((string) $data[$key]) : null;

        return [
            'judul' => trim((string) $data['judul']),
            'desc' => $text('desc'),
            'button' => $text('button') ?? '',
            'sort' => isset($data['sort']) ? (int) $data['sort'] : null,
            'user_id' => $userId ?? 0,
            'date_time' => now(),
        ];
    }

    /** @param array<string, mixed> $attributes */
    private function persist(Slide $slide, array $attributes, ?UploadedFile $image): Slide
    {
        // Gambar lama tidak dihapus (arsip). Gambar baru dihapus lagi bila penyimpanan data gagal.
        $stored = $image !== null ? $this->media->store($image, self::IMAGE_FOLDER, Str::limit($attributes['judul'], 60, '')) : null;

        try {
            $slide->fill($attributes);
            if ($stored !== null) {
                $slide->image = $stored;
            }
            $slide->save();
        } catch (Throwable $exception) {
            $this->media->delete(self::IMAGE_FOLDER, $stored);
            throw $exception;
        }

        return $slide;
    }

    /** Urutan setelah slide terakhir (tanpa menghitung slide `$exceptId` sendiri). */
    private function nextSort(?int $exceptId = null): int
    {
        return (int) Slide::query()
            ->when($exceptId !== null, static fn ($query) => $query->whereKeyNot($exceptId))
            ->max('sort') + 1;
    }
}
