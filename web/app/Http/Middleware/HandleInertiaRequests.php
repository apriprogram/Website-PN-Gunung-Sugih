<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Data yang tersedia di semua halaman (lihat tipe `SharedProps` di resources/js/types).
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        /** @var User|null $user */
        $user = $request->user();

        return [
            ...parent::share($request),
            'app' => [
                'name' => config('pngs.name'),
                'shortName' => config('pngs.short_name'),
                'institution' => config('pngs.institution'),
                'logo' => config('pngs.logo'),
                'logoSmall' => config('pngs.logo_small'),
                'mediaUrl' => config('pngs.media_url'),
            ],
            'auth' => [
                'user' => $user === null ? null : [
                    'id' => $user->id_user,
                    'username' => $user->username,
                    'name' => $user->displayName(),
                    'email' => $user->email,
                    'photo' => $user->photoUrl(),
                ],
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
