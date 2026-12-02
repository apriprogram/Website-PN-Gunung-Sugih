<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\System\ContactServiceRequest;
use App\Http\Resources\Admin\ContactServiceResource;
use App\Models\ContactService;
use App\Services\ActivityLogger;
use App\Support\LegacyText;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Layanan kontak (pengaduan, WhatsApp) yang tampil di website. */
class ContactServiceController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = ['q' => trim((string) $request->query('q', ''))];

        // Kolom utf8mb3: buang emoji dsb. dari kata kunci; bila tak tersisa, filter diabaikan.
        $term = LegacyText::forSearch($filters['q'], LegacyText::UTF8MB3);

        $services = ContactService::query()
            ->when($term !== '', static function ($query) use ($term): void {
                $query->where(static function ($q) use ($term): void {
                    $q->where('name', 'like', "%{$term}%")
                        ->orWhere('desc', 'like', "%{$term}%")
                        ->orWhere('phone', 'like', "%{$term}%");
                });
            })
            ->orderBy('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/system/contact-services/index', [
            'services' => ContactServiceResource::collection($services),
            'filters' => $filters,
        ]);
    }

    public function show(ContactService $contactService): ContactServiceResource
    {
        return ContactServiceResource::make($contactService);
    }

    public function create(): Response
    {
        return Inertia::render('admin/system/contact-services/form', ['service' => null]);
    }

    public function store(ContactServiceRequest $request): RedirectResponse
    {
        $service = ContactService::query()->create([
            ...$this->payload($request),
            'date_post' => now(),
            'last_update' => now(),
        ]);

        ActivityLogger::log('call_service', $service->id, "tambah layanan kontak: {$service->name}");

        return to_route('admin.contact-services.index')->with('success', 'Layanan kontak berhasil ditambahkan.');
    }

    public function edit(ContactService $contactService): Response
    {
        return Inertia::render('admin/system/contact-services/form', [
            'service' => ContactServiceResource::make($contactService)->resolve(),
        ]);
    }

    public function update(ContactServiceRequest $request, ContactService $contactService): RedirectResponse
    {
        $contactService->update([
            ...$this->payload($request),
            'date_post' => $contactService->date_post ?? now(),
            'last_update' => now(),
        ]);

        ActivityLogger::log('call_service', $contactService->id, "ubah layanan kontak: {$contactService->name}");

        return to_route('admin.contact-services.index')->with('success', 'Layanan kontak berhasil diperbarui.');
    }

    public function destroy(ContactService $contactService): RedirectResponse
    {
        $name = $contactService->name;
        $contactService->delete();

        ActivityLogger::log('call_service', $contactService->id, "hapus layanan kontak: {$name}");

        return back()->with('success', 'Layanan kontak berhasil dihapus.');
    }

    /** @return array{name: string, desc: string|null, phone: string} */
    private function payload(ContactServiceRequest $request): array
    {
        $data = $request->validated();

        return [
            'name' => $data['name'],
            'desc' => ($data['desc'] ?? '') !== '' ? $data['desc'] : null,
            'phone' => $data['phone'],
        ];
    }
}
