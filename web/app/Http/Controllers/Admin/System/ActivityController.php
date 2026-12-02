<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\ActivityResource;
use App\Models\ActivityRecord;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

/** Log aktivitas admin (read-only). */
class ActivityController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'module' => trim((string) $request->query('module', '')),
            'user' => ctype_digit((string) $request->query('user', '')) ? (string) $request->query('user') : '',
            'from' => self::dateOrEmpty($request->query('from')),
            'to' => self::dateOrEmpty($request->query('to')),
        ];

        $activities = ActivityRecord::query()
            ->with('user:id_user,username,full_name,foto')
            ->when($filters['q'] !== '', static fn ($q) => $q->where('activity', 'like', "%{$filters['q']}%"))
            ->when($filters['module'] !== '', static fn ($q) => $q->where('model_name', $filters['module']))
            ->when($filters['user'] !== '', static fn ($q) => $q->where('user_id', (int) $filters['user']))
            ->when($filters['from'] !== '', static fn ($q) => $q->where('created_at', '>=', Carbon::parse($filters['from'])->startOfDay()))
            ->when($filters['to'] !== '', static fn ($q) => $q->where('created_at', '<=', Carbon::parse($filters['to'])->endOfDay()))
            ->orderByDesc('id')
            ->paginate(25)
            ->withQueryString();

        $modules = ActivityRecord::query()
            ->whereNotNull('model_name')
            ->where('model_name', '!=', '')
            ->distinct()
            ->orderBy('model_name')
            ->pluck('model_name')
            ->map(static fn (string $module): array => ['value' => $module, 'label' => ActivityResource::moduleLabel($module)])
            ->sortBy('label')
            ->values()
            ->all();

        $users = User::query()
            ->orderBy('username')
            ->get(['id_user', 'username', 'full_name'])
            ->map(static fn (User $user): array => ['value' => $user->id_user, 'label' => $user->displayName()])
            ->all();

        return Inertia::render('admin/system/activities/index', [
            'activities' => ActivityResource::collection($activities),
            'filters' => $filters,
            'moduleOptions' => $modules,
            'userOptions' => $users,
        ]);
    }

    /** Terima hanya tanggal Y-m-d yang valid; selain itu filter diabaikan. */
    private static function dateOrEmpty(mixed $value): string
    {
        $value = trim((string) $value);
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) !== 1) {
            return '';
        }

        [$year, $month, $day] = array_map('intval', explode('-', $value));

        return checkdate($month, $day, $year) ? $value : '';
    }
}
