<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Support\MediaUrl;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

/** Gambar relatif lama `/images/...` di konten HTML diarahkan ke server media bila filenya ada. */
class LegacyImageTest extends TestCase
{
    private string $root;

    protected function setUp(): void
    {
        parent::setUp();

        // Disk `media` sementara di folder temp sendiri (tidak bergantung pada storage/framework/testing).
        $this->root = sys_get_temp_dir().DIRECTORY_SEPARATOR.'pngs-legacy-images-'.Str::lower(Str::random(8));
        Storage::set('media', Storage::build(['driver' => 'local', 'root' => $this->root]));
    }

    protected function tearDown(): void
    {
        (new Filesystem)->deleteDirectory($this->root);

        parent::tearDown();
    }

    public function test_existing_media_file_redirects_and_missing_file_is_404(): void
    {
        Storage::disk('media')->put('terkini/foto-sidang.jpg', 'isi gambar');

        $this->get('/images/stories/2019/foto-sidang.jpg')
            ->assertStatus(301)
            ->assertRedirect(MediaUrl::for('foto-sidang.jpg', 'terkini'));

        $this->get('/images/stories/tidak-ada.jpg')->assertNotFound();
        $this->get('/images/.env')->assertNotFound();
    }
}
