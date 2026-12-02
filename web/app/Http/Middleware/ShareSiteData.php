<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Http\Controllers\Site\Support\SiteNavigation;
use App\Models\ContactService;
use App\Models\SocialMedia;
use App\Services\InnovationService;
use App\Services\QuickLinkService;
use App\Support\Seo;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Data layout website publik (menu, kontak, media sosial, tautan) sebagai prop `site`.
 * Lihat tipe `SiteShared` di resources/js/components/site/types.ts.
 */
class ShareSiteData
{
    public function __construct(
        private readonly SiteNavigation $navigation,
        private readonly InnovationService $innovations,
        private readonly QuickLinkService $quickLinks,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        // SEO bawaan (canonical, gambar, deskripsi umum); halaman detail menimpanya lewat prop `seo` sendiri.
        Inertia::share('seo', static fn (): array => Seo::defaults());

        Inertia::share('site', fn (): array => [
            'name' => config('pngs.name'),
            'region' => config('pngs.region'),
            'menu' => $this->navigation->tree(),
            'contact' => [
                'address' => config('pngs.contact.address'),
                'email' => config('pngs.contact.email'),
                'whatsappUrl' => config('pngs.contact.whatsapp_url'),
                'mapsUrl' => config('pngs.contact.maps_url'),
                'mapsEmbedUrl' => config('pngs.contact.maps_embed_url'),
            ],
            'workHours' => config('pngs.work_hours'),
            'services' => $this->services(),
            'social' => $this->social(),
            'quickLinks' => $this->quickLinks->forSite(),
            'relatedLinks' => config('pngs.related_links'),
            'innovations' => $this->innovations->forSite(),
            'sipp' => [
                'caseList' => config('pngs.sipp.case_list'),
                'hearingSchedule' => config('pngs.sipp.hearing_schedule'),
            ],
            'loginUrl' => route('login'),
        ]);

        return $next($request);
    }

    /** @return list<array{id: int, name: string, description: string|null, phone: string|null, whatsapp: string|null}> */
    private function services(): array
    {
        return Cache::remember('site:services', SiteNavigation::CACHE_TTL, static fn (): array => ContactService::query()
            ->orderBy('id')
            ->get(['id', 'name', 'desc', 'phone'])
            ->map(static fn (ContactService $service): array => [
                'id' => $service->id,
                'name' => $service->name,
                'description' => $service->desc ?: null,
                'phone' => $service->phone ?: null,
                'whatsapp' => $service->whatsappNumber(),
            ])
            ->all());
    }

    /** @return array<string, string> */
    private function social(): array
    {
        return Cache::remember('site:social', SiteNavigation::CACHE_TTL, static fn (): array => SocialMedia::current()->links());
    }
}
