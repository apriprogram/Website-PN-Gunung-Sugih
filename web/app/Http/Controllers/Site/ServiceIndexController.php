<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Support\ServiceIndex;
use Inertia\Inertia;
use Inertia\Response;

/** Halaman publik Indeks Pelayanan Publik: grafik IKM, IPAK, SPKP per triwulan (data dari Site Setting). */
class ServiceIndexController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('site/service-index', ServiceIndex::forSite());
    }
}
