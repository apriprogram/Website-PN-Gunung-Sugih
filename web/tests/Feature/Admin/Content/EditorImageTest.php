<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Content;

use Illuminate\Http\UploadedFile;
use Tests\Feature\Admin\Content\Concerns\FakesMediaDisk;
use Tests\TestCase;

class EditorImageTest extends TestCase
{
    use FakesMediaDisk;

    public function test_admin_can_upload_image_from_editor(): void
    {
        $disk = $this->fakeMedia();
        $this->actingAsAdmin();

        $response = $this->postJson('/admin/editor/images', ['files' => [UploadedFile::fake()->image('foto kegiatan.jpg', 800, 600)]])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data.files');

        $url = (string) $response->json('data.files.0');
        $this->assertStringContainsString('/terkini/konten-', $url);
        $this->assertTrue($disk->exists('terkini/'.basename($url)));
    }

    public function test_non_image_is_rejected(): void
    {
        $this->fakeMedia();
        $this->actingAsAdmin();

        $this->postJson('/admin/editor/images', ['files' => [UploadedFile::fake()->create('skrip.php', 1, 'text/x-php')]])
            ->assertUnprocessable();
    }

    public function test_guest_cannot_upload(): void
    {
        $this->postJson('/admin/editor/images', ['files' => [UploadedFile::fake()->image('a.jpg')]])
            ->assertUnauthorized();
    }
}
