<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Services\VisitorTracker;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

/**
 * Mencatat kunjungan halaman publik ke tabel `visitors`.
 * Dijalankan di tahap terminate (setelah response dikirim pada PHP-FPM/LiteSpeed) agar tidak menahan halaman.
 */
class TrackVisit
{
    public function __construct(private readonly VisitorTracker $tracker) {}

    public function handle(Request $request, Closure $next): Response
    {
        return $next($request);
    }

    public function terminate(Request $request, Response $response): void
    {
        if (! $response->isSuccessful() || ! $this->tracker->shouldTrack($request)) {
            return;
        }

        try {
            $this->tracker->track($request);
        } catch (Throwable $e) {
            report($e);
        }
    }
}
