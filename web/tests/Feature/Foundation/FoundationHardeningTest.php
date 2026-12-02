<?php

declare(strict_types=1);

namespace Tests\Feature\Foundation;

use App\Models\User;
use App\Models\Video;
use App\Services\MediaStorage;
use App\Support\ContentHtml;
use App\Support\LegacyText;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

/** Perbaikan hasil review keamanan & integritas data pada fondasi. */
class FoundationHardeningTest extends TestCase
{
    public function test_video_update_keeps_publish_date_despite_on_update_timestamp(): void
    {
        $this->actingAsAdmin();
        $video = Video::query()->create(['title' => 'Lama', 'source' => 'EDwfpXMFNjg', 'status' => 'Show', 'date' => '2025-10-16 00:00:00']);

        $this->put(route('admin.videos.update', $video), ['title' => 'Baru', 'source' => 'EDwfpXMFNjg', 'status' => 'Hide', 'date' => '2025-10-16'])
            ->assertRedirect(route('admin.videos.index'));
        $this->assertSame('2025-10-16 00:00:00', (string) DB::table('video')->where('id', $video->id)->value('date'));

        $this->put(route('admin.videos.update', $video), ['title' => 'Baru lagi', 'source' => 'EDwfpXMFNjg', 'status' => 'Show'])
            ->assertRedirect(route('admin.videos.index'));
        $this->assertSame('2025-10-16 00:00:00', (string) DB::table('video')->where('id', $video->id)->value('date'));

        $this->put(route('admin.videos.update', $video), ['title' => 'Baru lagi', 'source' => 'EDwfpXMFNjg', 'status' => 'Show', 'date' => '2025-11-01']);
        $this->assertSame('2025-11-01 00:00:00', (string) DB::table('video')->where('id', $video->id)->value('date'));
    }

    public function test_deactivated_user_is_logged_out_on_next_request(): void
    {
        $user = $this->loginThroughForm();

        User::query()->whereKey($user->id_user)->update(['status' => 0]);
        $this->app['auth']->forgetGuards(); // request baru: user dimuat ulang dari database

        $this->get('/admin')->assertRedirect(route('login'))->assertSessionHas('error', 'Akun Anda dinonaktifkan. Hubungi administrator.');
        $this->assertGuest();
    }

    public function test_password_change_by_someone_else_ends_old_session(): void
    {
        $user = $this->loginThroughForm();

        User::query()->whereKey($user->id_user)->update(['password' => Hash::make('password-baru-123')]);
        $this->app['auth']->forgetGuards();

        $this->get('/admin')->assertRedirect(route('login'))->assertSessionHas('error', 'Password akun Anda telah diubah. Silakan masuk kembali.');
        $this->assertGuest();
    }

    public function test_active_user_session_stays_valid(): void
    {
        $this->loginThroughForm();
        $this->app['auth']->forgetGuards();

        $this->get('/admin')->assertOk();
    }

    private function loginThroughForm(): User
    {
        $user = $this->createAdmin(['email' => 'sesi@example.test']);
        $this->post('/admin/login', ['login' => 'sesi@example.test', 'password' => 'rahasia-123'])->assertRedirect(route('admin.dashboard'));
        $this->get('/admin')->assertOk();

        return $user;
    }

    public function test_media_storage_derives_extension_from_content(): void
    {
        Storage::fake('media');
        $storage = app(MediaStorage::class);

        $disguised = UploadedFile::fake()->create('foto.html', 10, 'image/jpeg');
        $name = $storage->store($disguised, 'pegawai', 'Nama Pegawai');
        $this->assertStringEndsWith('.jpg', $name);
        $this->assertStringStartsWith('nama-pegawai-', $name);

        $longPrefix = $storage->store(UploadedFile::fake()->create('a.png', 10, 'image/png'), 'users', str_repeat('sangat panjang ', 20));
        $this->assertLessThanOrEqual(100, strlen($longPrefix));

        $doc = $storage->storeWithOriginalName(UploadedFile::fake()->create('Laporan Tahunan 2025.pdf', 10, 'application/pdf'), 'dokumen');
        $this->assertStringEndsWith('.pdf', $doc);

        $this->expectException(ValidationException::class);
        $storage->store(UploadedFile::fake()->create('shell.php', 10, 'application/x-php'), 'galeri');
    }

    public function test_legacy_text_helpers(): void
    {
        $this->assertSame('Sidang Ä é', LegacyText::forSearch('Sidang 😀 Ä é', LegacyText::LATIN1));
        $this->assertTrue(LegacyText::fitsCharset('Café — “kutip”', LegacyText::LATIN1));
        $this->assertFalse(LegacyText::fitsCharset('中文', LegacyText::LATIN1));
        $this->assertSame('<p>Halo &#x1F600;</p>', LegacyText::encodeForColumn('<p>Halo 😀</p>', LegacyText::UTF8MB3));
    }

    public function test_emoji_search_does_not_crash_admin_lists(): void
    {
        $this->actingAsAdmin();

        $this->get(route('admin.posts.index', ['q' => 'sidang 😀']))->assertOk();
        $this->get(route('admin.pages.index', ['q' => '中文']))->assertOk();
        $this->get(route('admin.videos.index', ['q' => '😀']))->assertOk();
    }

    public function test_content_html_reescapes_attributes(): void
    {
        $html = ContentHtml::normalize('<a href="https://www.pn-gunungsugih.go.id/x&quot; onmouseover=&quot;alert(1)">t</a>');
        $this->assertStringNotContainsString('" onmouseover="', $html);
        $this->assertStringContainsString('href="/x&quot; onmouseover=&quot;alert(1)"', $html);
    }

    public function test_whitespace_only_content_is_treated_as_empty(): void
    {
        $this->assertSame('', ContentHtml::normalize("\r\n\r\n  \r\n"));
        $this->assertSame('<p>Isi</p>', ContentHtml::normalize("\r\n<p>Isi</p>\r\n"));
    }

    public function test_unknown_url_renders_indonesian_error_page(): void
    {
        $this->get('/alamat-yang-tidak-ada-sama-sekali')
            ->assertNotFound()
            ->assertInertia(fn ($page) => $page->component('error')->where('status', 404)->where('area', 'site'));
    }
}
