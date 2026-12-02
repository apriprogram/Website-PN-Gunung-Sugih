<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Media\Concerns;

use Illuminate\Filesystem\Filesystem;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Pengganti `Storage::fake('media')` dengan folder sementara unik per test di luar proyek.
 *
 * Folder bawaan `storage/framework/testing/disks/media` dipakai bersama oleh semua proses test dan ikut
 * dipantau Vite dev server; di Windows folder yang sedang dipantau tidak bisa langsung dibuat ulang setelah
 * dihapus sehingga test acak gagal ("Unable to create a directory"). Perilaku disk tetap sama: lokal, kosong.
 */
trait FakesMediaDisk
{
    /** @var list<string> */
    private array $fakeMediaRoots = [];

    protected function fakeMediaDisk(): FilesystemAdapter
    {
        $root = sys_get_temp_dir().DIRECTORY_SEPARATOR.'pngs-media-test-'.Str::lower(Str::random(12));
        $this->fakeMediaRoots[] = $root;

        /** @var FilesystemAdapter $disk */
        $disk = Storage::createLocalDriver(['root' => $root, 'throw' => true]);
        Storage::set('media', $disk);

        return $disk;
    }

    protected function tearDownFakesMediaDisk(): void
    {
        foreach ($this->fakeMediaRoots as $root) {
            (new Filesystem())->deleteDirectory($root);
        }
    }
}
