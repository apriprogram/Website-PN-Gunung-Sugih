<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Employee;
use App\Support\LegacyText;
use App\Support\SiteCache;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

/**
 * Simpan pegawai beserta foto dan atur urutan tampil per kategori.
 *
 * Catatan: di database produksi tabel `pegawai` masih MyISAM (data lama), sehingga transaksi tidak
 * benar-benar atomik di sana. Karena itu pengurutan dibuat idempoten: mengirim urutan yang sama
 * berulang kali selalu menghasilkan `sort` yang sama.
 */
final class EmployeeService
{
    public const PHOTO_FOLDER = 'pegawai';

    /** Batas kolom `pegawai.sort` (tinyint). */
    private const MAX_SORT = 127;

    public function __construct(private readonly MediaStorage $media)
    {
    }

    /** @param array<string, mixed> $data Data tervalidasi tanpa `photo`. */
    public function create(array $data, ?UploadedFile $photo): Employee
    {
        $attributes = $this->attributes($data);
        $attributes['sort'] ??= $this->nextSort($attributes['kategori_pegawai']);

        return $this->persist(new Employee(), $attributes, $photo);
    }

    /**
     * Urutan kosong berarti "taruh di urutan terakhir kategori" (sama seperti saat tambah).
     *
     * @param array<string, mixed> $data Data tervalidasi tanpa `photo`.
     */
    public function update(Employee $employee, array $data, ?UploadedFile $photo): Employee
    {
        $attributes = $this->attributes($data);
        $attributes['sort'] ??= $this->nextSort($attributes['kategori_pegawai'], $employee->id_pegawai);

        return $this->persist($employee, $attributes, $photo);
    }

    /**
     * Urutkan ulang pegawai satu kategori: `sort` = posisi (1, 2, 3, …).
     * Pegawai kategori itu yang tidak ikut dikirim ditempatkan di belakang dengan urutan lamanya.
     *
     * @param  list<int>  $ids
     * @return int Jumlah pegawai di kategori tersebut.
     */
    public function reorder(int $categoryId, array $ids): int
    {
        $total = DB::transaction(function () use ($categoryId, $ids): int {
            $current = Employee::query()
                ->where('kategori_pegawai', $categoryId)
                ->ordered()
                ->pluck('sort', 'id_pegawai');

            $ordered = array_values(array_unique([
                ...array_filter($ids, static fn (int $id): bool => $current->has($id)),
                ...$current->keys()->map(static fn ($id): int => (int) $id)->all(),
            ]));

            foreach ($ordered as $index => $id) {
                $sort = min($index + 1, self::MAX_SORT);
                if ($current->get($id) !== $sort) {
                    Employee::query()->whereKey($id)->update(['sort' => $sort]);
                }
            }

            return count($ordered);
        });

        // Penulisan lewat query builder tidak memicu event model, jadi cache website dikosongkan manual.
        SiteCache::flush();

        return $total;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data): array
    {
        $text = static fn (string $key): ?string => isset($data[$key]) && trim((string) $data[$key]) !== '' ? trim((string) $data[$key]) : null;
        // HTML editor: karakter di luar latin1 (emoji, huruf non-Latin) disimpan sebagai entitas HTML.
        $html = static fn (string $key): ?string => ($value = $text($key)) === null ? null : LegacyText::encodeForColumn($value, LegacyText::LATIN1);

        return [
            'nama' => trim((string) $data['nama']),
            'nip' => $text('nip'),
            'gol' => $text('gol'),
            'jabatan' => $text('jabatan'),
            'kategori_pegawai' => isset($data['kategori_pegawai']) ? (int) $data['kategori_pegawai'] : null,
            'rolemodel' => (int) ($data['rolemodel'] ?? 0),
            'sort' => isset($data['sort']) ? (int) $data['sort'] : null,
            'deskripsi' => $html('deskripsi'),
            'visimisi' => $html('visimisi'),
        ];
    }

    /** @param array<string, mixed> $attributes */
    private function persist(Employee $employee, array $attributes, ?UploadedFile $photo): Employee
    {
        // File lama tidak dihapus (arsip). File baru dihapus lagi bila penyimpanan data gagal.
        $stored = $photo !== null ? $this->media->store($photo, self::PHOTO_FOLDER, Str::limit($attributes['nama'], 60, '')) : null;

        try {
            $employee->fill($attributes);
            if ($stored !== null) {
                $employee->img = $stored;
            }
            $employee->save();
        } catch (Throwable $exception) {
            $this->media->delete(self::PHOTO_FOLDER, $stored);
            throw $exception;
        }

        return $employee;
    }

    /** Urutan setelah pegawai terakhir di kategori (tanpa menghitung pegawai `$exceptId` sendiri). */
    private function nextSort(?int $categoryId, ?int $exceptId = null): int
    {
        $max = Employee::query()
            ->when(
                $categoryId !== null,
                static fn ($query) => $query->where('kategori_pegawai', $categoryId),
                static fn ($query) => $query->whereNull('kategori_pegawai'),
            )
            ->when($exceptId !== null, static fn ($query) => $query->whereKeyNot($exceptId))
            ->max('sort');

        return min((int) $max + 1, self::MAX_SORT);
    }
}
