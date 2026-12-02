<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use App\Models\SocialMedia;
use Tests\TestCase;

class SocialMediaTest extends TestCase
{
    public function test_edit_treats_hash_as_empty(): void
    {
        $this->actingAsAdmin();
        SocialMedia::query()->forceCreate(['id' => 1, 'facebook' => '#', 'instagram' => 'https://www.instagram.com/pngunungsugih/']);

        $this->get(route('admin.social-media.edit'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/system/social-media/edit')
                ->where('links.facebook', '')
                ->where('links.instagram', 'https://www.instagram.com/pngunungsugih/'));
    }

    public function test_update_saves_urls_and_empty_as_null(): void
    {
        $this->actingAsAdmin();
        SocialMedia::query()->forceCreate(['id' => 1, 'facebook' => '#', 'twitter' => '#']);

        $this->put(route('admin.social-media.update'), [
            'facebook' => 'https://www.facebook.com/pngunungsugih',
            'instagram' => '',
            'youtube' => 'https://www.youtube.com/@pngunungsugih145',
            'twitter' => '#',
        ])->assertRedirect(route('admin.social-media.edit'));

        $this->assertDatabaseHas('sosial_media', [
            'id' => 1,
            'facebook' => 'https://www.facebook.com/pngunungsugih',
            'instagram' => null,
            'youtube' => 'https://www.youtube.com/@pngunungsugih145',
            'twitter' => null,
        ]);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'sosial_media']);
    }

    public function test_update_creates_singleton_row_when_missing(): void
    {
        $this->actingAsAdmin();

        $this->put(route('admin.social-media.update'), ['instagram' => 'https://www.instagram.com/pngunungsugih/'])
            ->assertRedirect(route('admin.social-media.edit'));

        $this->assertDatabaseHas('sosial_media', ['id' => 1, 'instagram' => 'https://www.instagram.com/pngunungsugih/']);
    }

    public function test_update_validates_urls(): void
    {
        $this->actingAsAdmin();

        $this->put(route('admin.social-media.update'), ['facebook' => 'facebook.com/abc', 'youtube' => 'javascript:alert(1)'])
            ->assertSessionHasErrors(['facebook', 'youtube']);
    }

    public function test_emoji_in_url_is_rejected(): void
    {
        $this->actingAsAdmin();

        $this->put(route('admin.social-media.update'), ['instagram' => "https://www.instagram.com/\u{1F600}"])
            ->assertStatus(302)
            ->assertSessionHasErrors(['instagram']);
    }
}
