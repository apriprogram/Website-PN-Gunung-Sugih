<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Content\Concerns;

use Closure;
use Illuminate\Http\RedirectResponse;

/**
 * Setelah hapus/ubah status dari tabel, kembali ke daftar dengan filter yang sama, tetapi nomor halaman
 * dibatasi ke halaman terakhir yang masih ada (mis. menghapus satu-satunya baris di halaman terakhir
 * tidak mendaratkan pengguna di halaman kosong). Bila aksi tidak dipicu dari daftar, kembali ke halaman asal.
 */
trait ReturnsToIndexPage
{
    /** Pilihan "Tampilkan N data" di tabel konten. */
    public const PER_PAGE_OPTIONS = [10, 15, 25, 50, 100];

    public const DEFAULT_PER_PAGE = 15;

    /**
     * Potongan HTML mulai dari <img> pertama di kolom `deskripsi` (thumbnail tabel) tanpa memuat isi longtext utuh.
     * NULL bila isi tidak memuat gambar.
     */
    protected const FIRST_IMAGE_SQL = "SUBSTRING(deskripsi, NULLIF(LOCATE('<img', deskripsi), 0), 600) AS first_image_html";

    /**
     * Pilihan urutan tabel berita & pengumuman: kunci => [label, kolom, arah]. Kunci pertama = bawaan.
     *
     * @var array<string, array{0: string, 1: string, 2: 'asc'|'desc'}>
     */
    protected const POST_SORTS = [
        'newest' => ['Tanggal terbaru', 'date_post', 'desc'],
        'oldest' => ['Tanggal terlama', 'date_post', 'asc'],
        'updated' => ['Terakhir diubah', 'last_update', 'desc'],
        'title_asc' => ['Judul A–Z', 'title', 'asc'],
        'title_desc' => ['Judul Z–A', 'title', 'desc'],
        'hits' => ['Paling banyak dilihat', 'hits', 'desc'],
    ];

    /**
     * @param array<string, array{0: string, 1: string, 2: string}> $sorts
     * @return list<array{value: string, label: string}>
     */
    protected static function sortOptions(array $sorts): array
    {
        return array_map(static fn (string $key, array $sort): array => ['value' => $key, 'label' => $sort[0]], array_keys($sorts), $sorts);
    }

    /**
     * @param Closure(array<string, mixed>): int $countMatching Jumlah baris untuk query string daftar sebelumnya.
     */
    protected function backToIndex(string $routeName, Closure $countMatching, ?int $perPage = null): RedirectResponse
    {
        $previous = (string) url()->previous();
        $index = route($routeName);

        if (parse_url($previous, PHP_URL_PATH) !== parse_url($index, PHP_URL_PATH)) {
            return back();
        }

        parse_str((string) parse_url($previous, PHP_URL_QUERY), $query);
        $perPage ??= self::perPage($query);
        $page = is_string($query['page'] ?? null) ? (int) $query['page'] : 1;

        if ($page > 1) {
            $lastPage = max(1, (int) ceil($countMatching($query) / $perPage));
            if ($page > $lastPage) {
                $query['page'] = $lastPage;
            }
        }

        return redirect()->to($query === [] ? $index : $index.'?'.http_build_query($query));
    }

    /** Jumlah baris per halaman (`?per_page=`), hanya dari pilihan yang diizinkan. */
    protected static function perPage(array $query): int
    {
        $value = (int) self::queryString($query, 'per_page');

        return in_array($value, self::PER_PAGE_OPTIONS, true) ? $value : self::DEFAULT_PER_PAGE;
    }

    /**
     * Kunci urutan (`?sort=`) bila ada di daftar yang diizinkan, selain itu bawaan (kunci pertama).
     *
     * @param array<string, mixed> $allowed
     */
    protected static function sortKey(array $query, array $allowed): string
    {
        $sort = self::queryString($query, 'sort');

        return array_key_exists($sort, $allowed) ? $sort : (string) array_key_first($allowed);
    }

    /** Nilai filter teks dari query string (abaikan nilai array/kosong). */
    protected static function queryString(array $query, string $key): string
    {
        return is_string($query[$key] ?? null) ? trim($query[$key]) : '';
    }
}
