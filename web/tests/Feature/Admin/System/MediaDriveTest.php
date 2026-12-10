<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use Tests\TestCase;

class MediaDriveTest extends TestCase
{
    public function test_guest_is_sent_to_login(): void
    {
        $this->get(route('admin.media-drive'))->assertRedirect(route('login'));
    }

    public function test_redirects_to_media_manager_with_signed_token(): void
    {
        config(['pngs.media_drive.url' => 'https://media.example.test', 'pngs.media_drive.secret' => 'rahasia']);
        $this->actingAsAdmin(['full_name' => 'Operator Web']);

        $location = $this->get(route('admin.media-drive'))->assertRedirect()->headers->get('Location');

        $this->assertStringStartsWith('https://media.example.test/?sso=', $location);
        [$payload, $signature] = explode('.', substr($location, strlen('https://media.example.test/?sso=')), 2);
        $this->assertSame(hash_hmac('sha256', $payload, 'rahasia'), $signature);

        $data = json_decode(base64_decode(strtr($payload, '-_', '+/')), true);
        $this->assertSame('Operator Web', $data['name']);
        $this->assertGreaterThan(time(), $data['exp']);
    }

    public function test_unavailable_without_secret(): void
    {
        config(['pngs.media_drive.secret' => '']);
        $this->actingAsAdmin();

        $this->get(route('admin.media-drive'))->assertStatus(503);
    }
}
