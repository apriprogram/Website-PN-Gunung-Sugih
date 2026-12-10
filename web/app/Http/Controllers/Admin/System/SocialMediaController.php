<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\System\SocialMediaRequest;
use App\Models\SocialMedia;
use App\Services\ActivityLogger;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Tautan akun media sosial resmi (satu baris `sosial_media` id = 1). */
class SocialMediaController extends Controller
{
    public function edit(): Response
    {
        $social = SocialMedia::current();
        $links = $social->links();

        return Inertia::render('admin/system/social-media/edit', [
            'links' => array_combine(
                SocialMediaRequest::NETWORKS,
                array_map(static fn (string $network): string => $links[$network] ?? '', SocialMediaRequest::NETWORKS),
            ),
            'email' => SiteSettings::email() ?? '',
            'address' => SiteSettings::address(),
        ]);
    }

    public function update(SocialMediaRequest $request): RedirectResponse
    {
        $social = SocialMedia::current();
        // `id` tidak fillable sehingga firstOrNew() tidak mengisinya bila baris belum ada.
        $social->id = SocialMedia::SINGLETON_ID;
        $data = $request->validated();
        SiteSettings::put(['email' => $data['email'] ?? '', 'address' => $data['address'] ?? '']);
        unset($data['email'], $data['address']);
        $social->fill($data)->save();

        ActivityLogger::log('sosial_media', SocialMedia::SINGLETON_ID, 'ubah tautan media sosial');

        return to_route('admin.social-media.edit')->with('success', 'Tautan media sosial berhasil disimpan.');
    }
}
