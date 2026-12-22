<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Support\ServiceIndex;
use Tests\TestCase;

class ServiceIndexTest extends TestCase
{
    public function test_category_follows_permenpan_bands(): void
    {
        $this->assertSame('A', ServiceIndex::category('ikm', 3.60)['grade']);
        $this->assertSame('B', ServiceIndex::category('ikm', 3.20)['grade']);
        $this->assertSame('C', ServiceIndex::category('ikm', 2.70)['grade']);
        $this->assertSame('D', ServiceIndex::category('ikm', 2.00)['grade']);
        $this->assertSame('A', ServiceIndex::category('ipak', 3.30)['grade']);
    }

    public function test_public_page_shows_saved_entries(): void
    {
        ServiceIndex::save([
            'survey_urls' => ['ikm' => 'https://example.test/survei'],
            'entries' => [
                ['type' => 'ikm', 'year' => 2026, 'quarter' => 1, 'score' => 3.4],
                ['type' => 'ikm', 'year' => 2026, 'quarter' => 2, 'score' => 3.6],
            ],
        ]);

        $this->get('/indeks-pelayanan-publik')->assertOk()->assertInertia(fn ($page) => $page
            ->component('site/service-index')
            ->where('hasData', true)
            ->where('types.0.latest.quarter', 2)
            ->where('types.0.previous.quarter', 1));
    }
}
