<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\System\IntegrityZoneRequest;
use App\Http\Resources\Admin\IntegrityZoneResource;
use App\Models\IntegrityZone;
use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Area Zona Integritas (8 baris tetap): hanya lihat & ubah, tanpa tambah/hapus. */
class IntegrityZoneController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/system/integrity-zones/index', [
            'zones' => IntegrityZoneResource::collection(IntegrityZone::query()->orderBy('id')->get())->resolve(),
            'publicUrl' => route('integrity-zone.index'),
        ]);
    }

    public function show(IntegrityZone $integrityZone): IntegrityZoneResource
    {
        return IntegrityZoneResource::make($integrityZone);
    }

    public function edit(IntegrityZone $integrityZone): Response
    {
        return Inertia::render('admin/system/integrity-zones/form', [
            'zone' => IntegrityZoneResource::make($integrityZone)->resolve(),
        ]);
    }

    public function update(IntegrityZoneRequest $request, IntegrityZone $integrityZone): RedirectResponse
    {
        $integrityZone->update($request->validated());

        ActivityLogger::log('zona_integritas', $integrityZone->id, "ubah zona integritas: {$integrityZone->nama_kategori}");

        return to_route('admin.integrity-zones.index')->with('success', 'Area zona integritas berhasil diperbarui.');
    }
}
