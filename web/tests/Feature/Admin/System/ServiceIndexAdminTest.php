<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use App\Support\ServiceIndex;
use Tests\TestCase;

class ServiceIndexAdminTest extends TestCase
{
    public function test_admin_can_save_entries(): void
    {
        $this->actingAsAdmin();

        $this->get('/admin/service-index')->assertOk();
        $this->put('/admin/service-index', [
            'survey_urls' => ['ikm' => 'https://example.test/survei'],
            'entries' => [['type' => 'ikm', 'year' => 2026, 'quarter' => 3, 'score' => '3.55', 'respondents' => 100]],
        ])->assertRedirect(route('admin.service-index.edit'));

        $this->assertSame(3.55, ServiceIndex::stored()['entries'][0]['score']);
    }

    public function test_duplicate_period_is_rejected(): void
    {
        $this->actingAsAdmin();

        $entry = ['type' => 'ikm', 'year' => 2026, 'quarter' => 1, 'score' => '3.4'];
        $this->put('/admin/service-index', ['entries' => [$entry, $entry]])->assertSessionHasErrors();
    }
}
