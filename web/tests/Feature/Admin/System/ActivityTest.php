<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use App\Models\ActivityRecord;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class ActivityTest extends TestCase
{
    private function record(string $module, ?int $userId, string $activity, string $date): ActivityRecord
    {
        $record = ActivityRecord::query()->create(['model_name' => $module, 'model_id' => 1, 'user_id' => $userId, 'activity' => $activity]);
        $record->forceFill(['created_at' => Carbon::parse($date)])->save();

        return $record;
    }

    public function test_index_paginates_25_with_user_and_options(): void
    {
        $admin = $this->actingAsAdmin(['full_name' => 'Operator Web']);
        foreach (range(1, 30) as $i) {
            $this->record('post', $admin->id_user, "publish post {$i}", '2026-01-01 08:00:00');
        }

        $this->get(route('admin.activities.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/system/activities/index')
                ->has('activities.data', 25)
                ->where('activities.meta.total', 30)
                ->where('activities.data.0.user.name', 'Operator Web')
                ->where('activities.data.0.moduleLabel', 'Berita & Artikel')
                ->where('moduleOptions.0.value', 'post'));
    }

    public function test_index_filters_by_module_user_date_and_text(): void
    {
        $admin = $this->actingAsAdmin();
        $other = $this->createAdmin();
        $this->record('post', $admin->id_user, 'publish post Sidang', '2026-03-10 09:00:00');
        $this->record('pegawai', $admin->id_user, 'ubah pegawai', '2026-03-10 10:00:00');
        $this->record('post', $other->id_user, 'publish post lain', '2026-03-10 11:00:00');
        $this->record('post', $admin->id_user, 'publish post lama', '2025-12-31 23:59:00');

        $this->get(route('admin.activities.index', [
            'module' => 'post',
            'user' => $admin->id_user,
            'from' => '2026-03-01',
            'to' => '2026-03-10',
            'q' => 'Sidang',
        ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('activities.data', 1)
                ->where('activities.data.0.activity', 'publish post Sidang')
                ->where('filters.from', '2026-03-01'));
    }

    public function test_invalid_dates_are_ignored(): void
    {
        $this->actingAsAdmin();

        $this->get(route('admin.activities.index', ['from' => '2026-02-31', 'to' => 'kemarin']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('filters.from', '')->where('filters.to', ''));
    }
}
