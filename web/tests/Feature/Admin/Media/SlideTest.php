<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Media;

use App\Models\Slide;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Feature\Admin\Media\Concerns\FakesMediaDisk;
use Tests\TestCase;

class SlideTest extends TestCase
{
    use FakesMediaDisk;

    public function test_index_lists_slides_in_order(): void
    {
        $this->actingAsAdmin();
        Slide::query()->create(['judul' => 'Slide Kedua Uji', 'image' => 'b.png', 'sort' => 2]);
        Slide::query()->create(['judul' => 'Slide Pertama Uji', 'image' => 'a.png', 'sort' => 1]);

        $this->get(route('admin.slides.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/media/slides/index')
                ->where('slides', function ($slides): bool {
                    $titles = collect($slides)->pluck('title')->filter(fn ($t) => str_ends_with((string) $t, 'Uji'))->values()->all();

                    return $titles === ['Slide Pertama Uji', 'Slide Kedua Uji'];
                }));
    }

    public function test_show_returns_json_with_resolved_button_url(): void
    {
        $this->actingAsAdmin();
        $slide = Slide::query()->create(['judul' => 'Selamat Datang', 'image' => 'hero.png', 'button' => '{url}/halaman/1', 'desc' => 'Deskripsi']);

        $this->getJson(route('admin.slides.show', $slide))
            ->assertOk()
            ->assertJsonPath('data.title', 'Selamat Datang')
            ->assertJsonPath('data.buttonUrl', '/halaman/1')
            ->assertJsonPath('data.imageUrl', config('pngs.media_url').'/slideshow/hero.png');
    }

    public function test_store_requires_image_and_saves_slide(): void
    {
        $this->fakeMediaDisk();
        $admin = $this->actingAsAdmin();

        $this->post(route('admin.slides.store'), ['judul' => '', 'sort' => -1])
            ->assertSessionHasErrors(['judul', 'image', 'sort']);

        $this->post(route('admin.slides.store'), [
            'judul' => 'Layanan e-Court',
            'desc' => 'Daftar perkara secara elektronik.',
            'button' => 'https://ecourt.mahkamahagung.go.id',
            'image' => UploadedFile::fake()->create('ecourt.webp', 300, 'image/webp'),
        ])->assertRedirect(route('admin.slides.index'));

        $slide = Slide::query()->where('judul', 'Layanan e-Court')->firstOrFail();
        $this->assertSame((int) $admin->getAuthIdentifier(), $slide->user_id);
        $this->assertNotNull($slide->date_time);
        $this->assertSame((int) Slide::query()->max('sort'), $slide->sort);
        Storage::disk('media')->assertExists('slideshow/'.$slide->image);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'slideshow', 'model_id' => $slide->id]);
    }

    public function test_update_without_new_image_keeps_old_image(): void
    {
        $this->fakeMediaDisk();
        $this->actingAsAdmin();
        $slide = Slide::query()->create(['judul' => 'Lama', 'image' => 'lama.png', 'sort' => 3]);

        $this->post(route('admin.slides.update', $slide), ['_method' => 'put', 'judul' => 'Baru', 'button' => '', 'sort' => 3])
            ->assertRedirect(route('admin.slides.index'));

        $slide->refresh();
        $this->assertSame('Baru', $slide->judul);
        $this->assertSame('lama.png', $slide->image);
        $this->assertSame(3, $slide->sort);
    }

    public function test_reorder(): void
    {
        $this->actingAsAdmin();
        $a = Slide::query()->create(['judul' => 'A', 'image' => 'a.png', 'sort' => 1]);
        $b = Slide::query()->create(['judul' => 'B', 'image' => 'b.png', 'sort' => 2]);

        $this->from(route('admin.slides.index'))
            ->post(route('admin.slides.reorder'), ['ids' => [$b->id, $a->id]])
            ->assertRedirect(route('admin.slides.index'))
            ->assertSessionHasNoErrors();

        $this->assertSame(1, $b->refresh()->sort);
        $this->assertSame(2, $a->refresh()->sort);

        $this->post(route('admin.slides.reorder'), ['ids' => [999999]])->assertSessionHasErrors(['ids.0']);
    }

    public function test_destroy_keeps_image_file(): void
    {
        $this->fakeMediaDisk();
        Storage::disk('media')->put('slideshow/arsip.png', 'gambar');
        $this->actingAsAdmin();
        $slide = Slide::query()->create(['judul' => 'Hapus', 'image' => 'arsip.png']);

        $this->delete(route('admin.slides.destroy', $slide))->assertRedirect();

        $this->assertDatabaseMissing('slideshow', ['id' => $slide->id]);
        Storage::disk('media')->assertExists('slideshow/arsip.png');
    }

    public function test_emoji_in_text_gets_validation_error_instead_of_server_error(): void
    {
        $this->actingAsAdmin();
        $slide = Slide::query()->create(['judul' => 'Lama', 'image' => 'lama.png', 'sort' => 1]);

        $this->put(route('admin.slides.update', $slide), ['judul' => 'Selamat datang 🎉', 'desc' => 'Layanan 👍', 'sort' => 1])
            ->assertRedirect()
            ->assertSessionHasErrors(['judul', 'desc']);

        $this->assertSame('Lama', $slide->refresh()->judul);
    }

    /** @return array<string, array{0: string, 1: string|null}> */
    public static function buttonLinks(): array
    {
        return [
            'https' => ['https://ecourt.mahkamahagung.go.id/', 'https://ecourt.mahkamahagung.go.id/'],
            'path situs' => ['/halaman/12', '/halaman/12'],
            'placeholder lama' => ['{url}/page/65b9eea6', '{url}/page/65b9eea6'],
            'anchor' => ['#layanan', '#layanan'],
            'domain tanpa skema' => ['ecourt.mahkamahagung.go.id/daftar', 'https://ecourt.mahkamahagung.go.id/daftar'],
            'javascript' => ['javascript:alert(1)', null],
            'path tanpa garis miring' => ['halaman/12', null],
            'protokol relatif' => ['//contoh.com', null],
        ];
    }

    #[DataProvider('buttonLinks')]
    public function test_button_link_is_normalized_or_rejected(string $input, ?string $stored): void
    {
        $this->actingAsAdmin();
        $slide = Slide::query()->create(['judul' => 'Tautan', 'image' => 'a.png', 'sort' => 1]);

        $response = $this->put(route('admin.slides.update', $slide), ['judul' => 'Tautan', 'button' => $input, 'sort' => 1]);

        if ($stored === null) {
            $response->assertSessionHasErrors(['button']);
            $this->assertSame('', (string) $slide->refresh()->button);
        } else {
            $response->assertSessionHasNoErrors();
            $this->assertSame($stored, $slide->refresh()->button);
        }
    }

    public function test_update_with_empty_sort_moves_slide_to_end(): void
    {
        $this->actingAsAdmin();
        $first = Slide::query()->create(['judul' => 'Pertama', 'image' => 'a.png', 'sort' => 1]);
        $last = Slide::query()->create(['judul' => 'Terakhir', 'image' => 'b.png', 'sort' => 9000]);

        $this->put(route('admin.slides.update', $first), ['judul' => 'Pertama', 'sort' => ''])->assertSessionHasNoErrors();

        $this->assertSame(9001, $first->refresh()->sort);
        $this->assertSame(9000, $last->refresh()->sort);
    }

    public function test_reorder_flushes_site_cache(): void
    {
        $this->actingAsAdmin();
        $a = Slide::query()->create(['judul' => 'A', 'image' => 'a.png', 'sort' => 1]);
        $b = Slide::query()->create(['judul' => 'B', 'image' => 'b.png', 'sort' => 2]);
        Cache::put('site:home', 'hero-lama');

        $this->post(route('admin.slides.reorder'), ['ids' => [$b->id, $a->id]])->assertSessionHasNoErrors();

        $this->assertFalse(Cache::has('site:home'));
    }
}
