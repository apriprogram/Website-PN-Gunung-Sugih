<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Content\Concerns;

use Illuminate\Filesystem\Filesystem;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Pengganti `Storage::fake('media')` yang memakai folder sementara unik di luar proyek.
 *
 * `Storage::fake()` selalu mengosongkan `storage/framework/testing/disks/media` bersama. Di Windows,
 * folder yang sedang dipantau proses lain (mis. watcher Vite) masuk status "delete pending" sehingga
 * `mkdir terkini` berikutnya gagal (UnableToCreateDirectory), dan test kelompok lain yang berjalan
 * bersamaan saling menghapus folder. Folder unik per test menghindari keduanya.
 */
trait FakesMediaDisk
{
    protected function fakeMedia(): FilesystemAdapter
    {
        $root = sys_get_temp_dir().DIRECTORY_SEPARATOR.'pngs-media-test-'.Str::lower(Str::random(12));

        /** @var FilesystemAdapter $disk */
        $disk = Storage::build(['driver' => 'local', 'root' => $root, 'throw' => false]);
        Storage::set('media', $disk);

        $this->beforeApplicationDestroyed(static fn () => (new Filesystem())->deleteDirectory($root));

        return $disk;
    }
}
