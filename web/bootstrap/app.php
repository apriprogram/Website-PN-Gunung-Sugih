<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\TrackVisit;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'track.visit' => TrackVisit::class,
        ]);

        // Daftar proxy tepercaya ada di config/trustedproxy.php (TRUSTED_PROXIES). Dari proxy itu hanya IP asli
        // dan skema (https) yang dipercaya; X-Forwarded-Host tidak, agar URL/redirect tidak bisa diarahkan ke host lain.
        $middleware->trustProxies(headers: Request::HEADER_X_FORWARDED_FOR | Request::HEADER_X_FORWARDED_PROTO);

        $middleware->redirectGuestsTo(fn () => route('login'));
        $middleware->redirectUsersTo(fn () => route('admin.dashboard'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Halaman error berbahasa Indonesia & berbranding PN Gunung Sugih (menggantikan halaman bawaan Laravel).
        $exceptions->respond(function (Response $response, Throwable $e, Request $request): Response {
            $status = $response->getStatusCode();

            // Respons yang memang sengaja dibuat (mis. 404 ramah website) dan permintaan API dibiarkan.
            if ($e instanceof HttpResponseException || ($request->expectsJson() && ! $request->header('X-Inertia'))) {
                return $response;
            }

            if ($status === 419) {
                return back()->with('error', 'Sesi Anda berakhir. Muat ulang halaman lalu coba lagi.');
            }

            $handled = [403, 404, 405, 413, 429, 500, 503];
            if (! in_array($status, $handled, true) || (config('app.debug') && $status >= 500)) {
                return $response;
            }

            return Inertia::render('error', [
                'status' => $status,
                'area' => $request->is('admin', 'admin/*') ? 'admin' : 'site',
                'brand' => [
                    'name' => config('pngs.name'),
                    'logo' => config('pngs.logo_small'),
                ],
            ])->toResponse($request)->setStatusCode($status);
        });
    })->create();
