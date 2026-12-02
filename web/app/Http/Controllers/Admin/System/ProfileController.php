<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\System\ProfilePasswordRequest;
use App\Http\Requests\Admin\System\ProfileRequest;
use App\Http\Resources\Admin\UserResource;
use App\Models\LoginRecord;
use App\Models\User;
use App\Services\ActivityLogger;
use App\Services\UserService;
use App\Support\AdminSession;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

/** Profil akun yang sedang login: data diri, foto, dan ganti password. */
class ProfileController extends Controller
{
    public function __construct(private readonly UserService $users)
    {
    }

    public function edit(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $user->loadCount('activities');
        $user->setRelation('loginRecords', LoginRecord::query()
            ->where('user_id', $user->id_user)
            ->orderByDesc('id')
            ->limit(5)
            ->get(['id', 'id_address', 'user_agent', 'created_at']));

        return Inertia::render('admin/system/profile/edit', [
            'profile' => UserResource::make($user)->resolve(),
        ]);
    }

    public function update(ProfileRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->users->save($user, $request->safe()->except('foto'), $request->file('foto'));

        ActivityLogger::log('users', $user->id_user, "ubah profil: {$user->username}");

        return to_route('admin.profile.edit')->with('success', 'Profil berhasil diperbarui.');
    }

    public function updatePassword(ProfilePasswordRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->forceFill(['password' => Hash::make((string) $request->validated('password'))])->save();
        // Sesi yang sedang dipakai tetap berlaku; sesi lain akun ini berakhir (EnsureUserIsActive).
        AdminSession::remember($request, $user->fresh() ?? $user);

        ActivityLogger::log('users', $user->id_user, "ganti password: {$user->username}");

        return to_route('admin.profile.edit')->with('success', 'Password berhasil diganti.');
    }
}
