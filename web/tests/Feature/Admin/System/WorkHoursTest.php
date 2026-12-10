<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use App\Support\SiteSettings;
use Tests\TestCase;

class WorkHoursTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        SiteSettings::put(['work_hours' => []]);
    }

    public function test_edit_shows_default_hours_split_into_times(): void
    {
        $this->actingAsAdmin();

        $this->get(route('admin.work-hours.edit'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/system/work-hours/edit')
                ->where('rows.0.day', 'Senin - Kamis')
                ->where('rows.0.start', '08:00')
                ->where('rows.0.end', '16:30'));
    }

    public function test_update_saves_hours_and_site_uses_them(): void
    {
        $this->actingAsAdmin();

        $this->put(route('admin.work-hours.update'), ['rows' => [
            ['day' => 'Senin - Kamis', 'start' => '07:30', 'end' => '16:00'],
            ['day' => 'Jumat', 'start' => '07:30', 'end' => '16:30'],
        ]])->assertRedirect(route('admin.work-hours.edit'));

        $this->assertSame([
            ['day' => 'Senin - Kamis', 'time' => '07.30 - 16.00'],
            ['day' => 'Jumat', 'time' => '07.30 - 16.30'],
        ], SiteSettings::workHours());

        $this->get('/')->assertInertia(fn ($page) => $page->where('site.workHours.0.time', '07.30 - 16.00'));
    }

    public function test_update_validates_rows(): void
    {
        $this->actingAsAdmin();

        $this->put(route('admin.work-hours.update'), ['rows' => [
            ['day' => '', 'start' => '16:00', 'end' => '08:00'],
        ]])->assertSessionHasErrors(['rows.0.day', 'rows.0.end']);
    }
}
