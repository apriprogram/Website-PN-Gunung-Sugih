<?php

declare(strict_types=1);

namespace Tests\Feature\Foundation;

use App\Services\MediaStorage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

final class MediaWebpTest extends TestCase
{
    public function test_large_photo_is_converted_to_webp_and_downscaled(): void
    {
        if (! function_exists('imagewebp')) {
            $this->markTestSkipped('GD tanpa dukungan WebP.');
        }
        $disk = Storage::fake(MediaStorage::DISK);

        $name = app(MediaStorage::class)->store(UploadedFile::fake()->image('foto.jpg', 3200, 1800), 'terkini', 'Kegiatan');

        $this->assertStringEndsWith('.webp', $name);
        $this->assertTrue($disk->exists('terkini/'.$name));
        [$width, $height] = getimagesizefromstring((string) $disk->get('terkini/'.$name));
        $this->assertSame([2560, 1440], [$width, $height]);
    }

    public function test_documents_folder_keeps_original_format(): void
    {
        Storage::fake(MediaStorage::DISK);

        $name = app(MediaStorage::class)->store(UploadedFile::fake()->image('scan.png', 400, 300), 'dokumen');

        $this->assertStringEndsWith('.png', $name);
    }

    public function test_gif_is_not_converted(): void
    {
        Storage::fake(MediaStorage::DISK);

        $name = app(MediaStorage::class)->store(UploadedFile::fake()->image('anim.gif', 300, 300), 'galeri');

        $this->assertStringEndsWith('.gif', $name);
    }
}
