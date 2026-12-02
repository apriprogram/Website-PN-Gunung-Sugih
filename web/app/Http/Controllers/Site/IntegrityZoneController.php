<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Support\SiteNavigation;
use App\Models\IntegrityZone;
use App\Support\ContentHtml;
use Inertia\Inertia;
use Inertia\Response;

/** Zona Integritas: 8 area dari tabel `zona_integritas` + tautan dokumen dari menu navigasi. */
class IntegrityZoneController extends Controller
{
    public function index(SiteNavigation $navigation): Response
    {
        $zones = IntegrityZone::query()->orderBy('id')->get(['id', 'nama_kategori', 'deskripsi']);

        return Inertia::render('site/integrity-zone/index', [
            'zones' => $zones->map(static fn (IntegrityZone $zone): array => [
                'id' => $zone->id,
                'name' => $zone->nama_kategori,
                'slug' => $zone->slug(),
                'content' => ContentHtml::normalize($zone->deskripsi),
            ])->all(),
            'section' => $navigation->section(route('integrity-zone.index', [], false)),
        ]);
    }
}
