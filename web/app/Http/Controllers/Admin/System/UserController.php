<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\System\UserRequest;
use App\Http\Resources\Admin\UserResource;
use App\Models\LoginRecord;
use App\Models\User;
use App\Services\ActivityLogger;
use App\Services\UserService;
use App\Support\AdminSession;
use App\Support\LegacyText;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Pengguna panel admin (tabel `tb_users`). */
class UserController extends Controller
{
    public function __construct(private readonly UserService $users)
    {
    }

    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'status' => in_array($request->query('status'), ['0', '1'], true) ? (string) $request->query('status') : '',
        ];

        // Kolom tb_users latin1: buang karakter yang tidak bisa dibandingkan; bila tak tersisa, filter diabaikan.
        $term = LegacyText::forSearch($filters['q'], LegacyText::LATIN1);

        $users = User::query()
            ->select(['id_user', 'username', 'email', 'full_name', 'status', 'last_login', 'foto'])
            ->selectSub(LoginRecord::query()->selectRaw('COUNT(*)')->whereColumn('login_record.user_id', 'tb_users.id_user'), 'login_count')
            ->when($term !== '', static function ($query) use ($term): void {
                $query->where(static function ($q) use ($term): void {
                    $q->where('username', 'like', "%{$term}%")
                        ->orWhere('email', 'like', "%{$term}%")
                        ->orWhere('full_name', 'like', "%{$term}%");
                });
            })
            ->when($filters['status'] !== '', static fn ($q) => $q->where('status', (int) $filters['status']))
            ->orderByDesc('status')
            ->orderBy('username')
            ->paginate(15)
            ->withQueryString();

        $statusCounts = User::query()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status');

        return Inertia::render('admin/system/users/index', [
            'users' => UserResource::collection($users),
            'filters' => $filters,
            'counts' => [
                'all' => (int) $statusCounts->sum(),
                'active' => (int) ($statusCounts[1] ?? 0),
                'inactive' => (int) ($statusCounts[0] ?? 0),
            ],
        ]);
    }

    public function show(User $user): UserResource
    {
        $user->loadCount('activities');
        $user->setRelation('loginRecords', LoginRecord::query()
            ->where('user_id', $user->id_user)
            ->orderByDesc('id')
            ->limit(10)
            ->get(['id', 'id_address', 'user_agent', 'created_at']));

        return UserResource::make($user);
    }

    public function create(): Response
    {
        return Inertia::render('admin/system/users/form', ['user' => null]);
    }

    public function store(UserRequest $request): RedirectResponse
    {
        $user = $this->users->save(new User(), $request->safe()->except('foto'), $request->file('foto'));

        ActivityLogger::log('users', $user->id_user, "tambah pengguna: {$user->username}");

        return to_route('admin.users.index')->with('success', 'Pengguna berhasil ditambahkan.');
    }

    public function edit(User $user): Response
    {
        return Inertia::render('admin/system/users/form', [
            'user' => UserResource::make($user)->resolve(),
        ]);
    }

    public function update(UserRequest $request, User $user): RedirectResponse
    {
        $this->users->save($user, $request->safe()->except('foto'), $request->file('foto'));

        if ($user->is($request->user())) {
            // Password akun sendiri mungkin berubah: perbarui sidik jari sesi agar tidak ikut ter-logout.
            AdminSession::remember($request, $user->fresh() ?? $user);
        }

        ActivityLogger::log('users', $user->id_user, "ubah pengguna: {$user->username}");

        return to_route('admin.users.index')->with('success', 'Pengguna berhasil diperbarui.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->is($request->user())) {
            return back()->with('error', 'Anda tidak dapat menghapus akun yang sedang dipakai.');
        }

        $username = $user->username;
        $user->delete();

        ActivityLogger::log('users', $user->id_user, "hapus pengguna: {$username}");

        return back()->with('success', 'Pengguna berhasil dihapus.');
    }
}
