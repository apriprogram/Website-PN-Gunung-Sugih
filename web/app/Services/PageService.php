<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\PublishStatus;
use App\Support\ContentHtml;
use App\Support\LegacyText;
use App\Models\NavigationMenu;
use App\Models\Page;
use App\Models\PageFile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Menyimpan halaman statis (`tb_pages`) dan lampiran dokumennya (`tb_files`, folder `uploads/dokumen`).
 * Menghapus halaman/lampiran hanya menghapus baris database; file di server media tetap ada (arsip).
 */
final class PageService
{
    public function __construct(private readonly MediaStorage $media) {}

    /** @param array<string, mixed> $data */
    public function create(array $data, int $authorId): Page
    {
        $now = Carbon::now();
        $page = new Page($this->attributes($data));
        $page->author = $authorId;
        $page->hits = 0;
        $page->date_post = $now;
        $page->last_update = $now;
        $page->save();

        return $page;
    }

    /** @param array<string, mixed> $data */
    public function update(Page $page, array $data, int $authorId): Page
    {
        $page->fill($this->attributes($data));
        $page->author = $authorId;
        $page->last_update = Carbon::now();
        $page->save();

        return $page;
    }

    public function toggleStatus(Page $page): Page
    {
        $page->status = (int) $page->status === PublishStatus::Publish->value
            ? PublishStatus::Draft->value
            : PublishStatus::Publish->value;
        $page->last_update = Carbon::now();
        $page->save();

        return $page;
    }

    /**
     * Hapus halaman beserta baris lampirannya, kecuali masih ditautkan dari menu navigasi AKTIF
     * (menu tersebut akan menjadi tautan 404). Menu nonaktif yang menautkannya dilepas (`menu_data` = 0)
     * dalam transaksi yang sama dan dicatat di log aktivitas.
     *
     * @return list<string> Nama menu aktif yang menghalangi penghapusan; kosong berarti halaman sudah terhapus.
     */
    public function deleteUnlessLinked(Page $page): array
    {
        return DB::transaction(static function () use ($page): array {
            $menus = NavigationMenu::query()
                ->where('menu_data', $page->id_pages)
                ->lockForUpdate()
                ->get(['id', 'menu_name', 'menu_status']);

            $active = $menus->filter(static fn (NavigationMenu $menu): bool => $menu->menu_status === 1);
            if ($active->isNotEmpty()) {
                return $active->pluck('menu_name')->map(static fn ($name): string => (string) $name)->values()->all();
            }

            if ($menus->isNotEmpty()) {
                NavigationMenu::query()->whereKey($menus->modelKeys())->update(['menu_data' => 0]);
                foreach ($menus as $menu) {
                    ActivityLogger::log('menu', $menu->id, "lepas tautan menu {$menu->menu_name} dari halaman yang dihapus: {$page->judul}");
                }
            }

            PageFile::query()->where('id_pages', $page->id_pages)->delete();
            $page->delete();

            return [];
        });
    }

    /**
     * Unggah lampiran lalu catat di `tb_files`. Bila penyimpanan database gagal, file yang baru
     * diunggah pada permintaan ini dibersihkan lagi.
     *
     * @param list<UploadedFile> $files
     * @return Collection<int, PageFile>
     */
    public function attachFiles(Page $page, array $files): Collection
    {
        $stored = [];

        try {
            return DB::transaction(function () use ($page, $files, &$stored): Collection {
                $now = Carbon::now();
                $records = new Collection();

                foreach ($files as $file) {
                    $name = $this->media->storeWithOriginalName($file, 'dokumen');
                    $stored[] = $name;
                    $records->push(PageFile::query()->create([
                        'id_pages' => $page->id_pages,
                        'nm_files' => $name,
                        'date_upload' => $now,
                    ]));
                }

                $page->last_update = $now;
                $page->save();

                return $records;
            });
        } catch (Throwable $exception) {
            foreach ($stored as $name) {
                $this->media->delete('dokumen', $name);
            }

            throw $exception;
        }
    }

    /**
     * @param array<string, mixed> $data
     * @return array{judul: string, status: int, deskripsi_seo: ?string, deskripsi: string}
     */
    private function attributes(array $data): array
    {
        return [
            'judul' => trim((string) $data['judul']),
            'status' => filter_var($data['status'], FILTER_VALIDATE_BOOLEAN)
                ? PublishStatus::Publish->value
                : PublishStatus::Draft->value,
            // Ringkasan SEO selalu dibuat otomatis dari judul + isi (tidak diisi manual di form).
            'deskripsi_seo' => LegacyText::transliterate(ContentHtml::seoSummary((string) $data['judul'], (string) $data['deskripsi'], 255), LegacyText::LATIN1) ?: null,
            'deskripsi' => (string) $data['deskripsi'],
        ];
    }
}
