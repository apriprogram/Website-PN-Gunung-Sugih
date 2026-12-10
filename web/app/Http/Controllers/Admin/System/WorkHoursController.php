<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\System\WorkHoursRequest;
use App\Services\ActivityLogger;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Jam pelayanan yang tampil di website (header, widget, Hubungi Kami). Disimpan di SiteSettings. */
class WorkHoursController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/system/work-hours/edit', [
            'rows' => array_map(static function (array $row): array {
                [$start, $end] = array_pad(array_map('trim', explode('-', (string) $row['time'], 2)), 2, '');

                return ['day' => (string) $row['day'], 'start' => str_replace('.', ':', $start), 'end' => str_replace('.', ':', $end)];
            }, SiteSettings::workHours()),
        ]);
    }

    public function update(WorkHoursRequest $request): RedirectResponse
    {
        $rows = array_map(static fn (array $row): array => [
            'day' => trim((string) $row['day']),
            'time' => str_replace(':', '.', (string) $row['start']).' - '.str_replace(':', '.', (string) $row['end']),
        ], $request->validated('rows'));

        SiteSettings::put(['work_hours' => array_values($rows)]);
        ActivityLogger::log('site_settings', null, 'ubah jam pelayanan');

        return to_route('admin.work-hours.edit')->with('success', 'Jam pelayanan berhasil disimpan.');
    }
}
