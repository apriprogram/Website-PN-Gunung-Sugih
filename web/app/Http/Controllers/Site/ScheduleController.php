<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Support\CourtSchedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Jadwal sidang dari SIPP: halaman penuh dan data JSON untuk navigasi tanggal di beranda. */
class ScheduleController extends Controller
{
    public function __construct(private readonly CourtSchedule $schedule) {}

    public function index(Request $request): Response
    {
        return Inertia::render('site/schedule/index', [
            'schedule' => $this->schedule->forDate(CourtSchedule::dateFrom($request->query('tanggal'))),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        return response()->json($this->schedule->forDate(CourtSchedule::dateFrom($request->query('tanggal'))))
            ->header('Cache-Control', 'public, max-age=300');
    }
}
