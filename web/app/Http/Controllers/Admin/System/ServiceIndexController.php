<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\System\ServiceIndexRequest;
use App\Services\ActivityLogger;
use App\Support\ServiceIndex;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Site Setting › Indeks Pelayanan Publik: nilai IKM/IPAK/SPKP per triwulan + tautan survei. */
class ServiceIndexController extends Controller
{
    public function edit(): Response
    {
        $stored = ServiceIndex::stored();

        return Inertia::render('admin/system/service-index/edit', [
            'surveyUrls' => $stored['survey_urls'],
            'entries' => $stored['entries'],
            'types' => array_map(static fn (string $key, array $meta): array => ['key' => $key] + $meta, array_keys(ServiceIndex::TYPES), ServiceIndex::TYPES),
            'elements' => ServiceIndex::ELEMENTS,
        ]);
    }

    public function update(ServiceIndexRequest $request): RedirectResponse
    {
        ServiceIndex::save([
            'survey_urls' => array_map(static fn (mixed $url): string => trim((string) $url), (array) $request->validated('survey_urls', [])),
            'entries' => array_values((array) $request->validated('entries', [])),
        ]);
        ActivityLogger::log('site_settings', null, 'ubah indeks pelayanan publik');

        return to_route('admin.service-index.edit')->with('success', 'Indeks Pelayanan Publik berhasil disimpan.');
    }
}
