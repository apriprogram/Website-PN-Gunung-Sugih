<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Media;

use App\Models\Video;
use Tests\TestCase;

/** Contoh pola test modul CRUD admin. */
class VideoTest extends TestCase
{
    public function test_index_lists_videos(): void
    {
        $this->actingAsAdmin();
        Video::query()->create(['title' => 'Sosialisasi Prodeo', 'source' => 'EDwfpXMFNjg', 'status' => 'Show']);

        $this->get(route('admin.videos.index', ['q' => 'Prodeo']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/media/videos/index')->where('videos.data.0.title', 'Sosialisasi Prodeo'));
    }

    public function test_store_accepts_youtube_url_and_saves_id(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.videos.store'), [
            'title' => 'Video baru',
            'source' => 'https://www.youtube.com/watch?v=EDwfpXMFNjg',
            'status' => 'Show',
        ])->assertRedirect(route('admin.videos.index'));

        $this->assertDatabaseHas('video', ['title' => 'Video baru', 'source' => 'EDwfpXMFNjg']);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'video']);
    }

    public function test_store_validates_input(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.videos.store'), ['title' => '', 'source' => '!!', 'status' => 'X'])
            ->assertSessionHasErrors(['title', 'source', 'status']);
    }

    public function test_show_returns_json_for_view_modal(): void
    {
        $this->actingAsAdmin();
        $video = Video::query()->create(['title' => 'Detail', 'source' => 'EDwfpXMFNjg', 'status' => 'Show']);

        $this->getJson(route('admin.videos.show', $video))->assertOk()->assertJsonPath('data.youtubeId', 'EDwfpXMFNjg');
    }

    public function test_update_and_destroy(): void
    {
        $this->actingAsAdmin();
        $video = Video::query()->create(['title' => 'Lama', 'source' => 'EDwfpXMFNjg', 'status' => 'Show']);

        $this->put(route('admin.videos.update', $video), ['title' => 'Baru', 'source' => 'EDwfpXMFNjg', 'status' => 'Hide'])
            ->assertRedirect(route('admin.videos.index'));
        $this->assertDatabaseHas('video', ['id' => $video->id, 'title' => 'Baru', 'status' => 'Hide']);

        $this->delete(route('admin.videos.destroy', $video))->assertRedirect();
        $this->assertDatabaseMissing('video', ['id' => $video->id]);
    }
}
