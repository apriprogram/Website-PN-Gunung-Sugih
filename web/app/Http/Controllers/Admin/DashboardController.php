<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\PostCategory;
use App\Http\Controllers\Controller;
use App\Models\ActivityRecord;
use App\Models\Album;
use App\Models\Employee;
use App\Models\Page;
use App\Models\Post;
use App\Models\Video;
use App\Services\VisitorTracker;
use App\Support\ContentHtml;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(VisitorTracker $visitors): Response
    {
        $stats = Cache::remember('admin-dashboard:counts', now()->addMinutes(2), static fn (): array => [
            'news' => Post::query()->news()->count(),
            'newsPublished' => Post::query()->news()->published()->count(),
            'announcements' => Post::query()->announcements()->count(),
            'pages' => Page::query()->count(),
            'pagesPublished' => Page::query()->published()->count(),
            'employees' => Employee::query()->count(),
            'albums' => Album::query()->count(),
            'videos' => Video::query()->count(),
        ]);

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'visitors' => $visitors->stats(),
            'monthly' => $this->monthlyPublications(),
            'latestPosts' => Post::query()
                ->news()
                ->latestFirst()
                ->limit(6)
                ->get(['id_post', 'title', 'kategori', 'status', 'date_post', 'image', 'hits'])
                ->map(static fn (Post $post): array => [
                    'id' => $post->id_post,
                    'title' => $post->title,
                    'category' => PostCategory::labelFor($post->kategori),
                    'status' => $post->status,
                    'date' => $post->date_post?->toIso8601String(),
                    'image' => $post->imageUrl(),
                    'hits' => $post->hits,
                ]),
            'latestAnnouncements' => Post::query()
                ->announcements()
                ->latestFirst()
                ->limit(5)
                ->get(['id_post', 'title', 'kategori', 'status', 'date_post'])
                ->map(static fn (Post $post): array => [
                    'id' => $post->id_post,
                    'title' => $post->title,
                    'category' => PostCategory::labelFor($post->kategori) ?? 'Pengumuman',
                    'status' => $post->status,
                    'date' => $post->date_post?->toIso8601String(),
                ]),
            'activities' => ActivityRecord::query()
                ->with('user:id_user,username,full_name')
                ->latest('id')
                ->limit(8)
                ->get()
                ->map(static fn (ActivityRecord $record): array => [
                    'id' => $record->id,
                    'activity' => ContentHtml::excerpt($record->activity, 120),
                    'module' => $record->model_name,
                    'user' => $record->user?->displayName() ?? 'Sistem',
                    'at' => $record->created_at?->toIso8601String(),
                ]),
        ]);
    }

    /**
     * Jumlah berita/artikel per bulan selama 12 bulan terakhir.
     *
     * @return list<array{month: string, label: string, count: int}>
     */
    private function monthlyPublications(): array
    {
        $start = Carbon::now()->startOfMonth()->subMonths(11);

        /** @var array<string, int> $counts */
        $counts = Cache::remember('admin-dashboard:monthly:'.$start->format('Y-m'), now()->addMinutes(10), static fn (): array => Post::query()
            ->news()
            ->where('date_post', '>=', $start)
            ->selectRaw("DATE_FORMAT(date_post, '%Y-%m') as ym, COUNT(*) as total")
            ->groupBy('ym')
            ->pluck('total', 'ym')
            ->map(static fn ($value): int => (int) $value)
            ->all());

        $months = [];
        for ($i = 0; $i < 12; $i++) {
            $month = $start->copy()->addMonths($i);
            $months[] = [
                'month' => $month->format('Y-m'),
                'label' => $month->translatedFormat('M'),
                'count' => $counts[$month->format('Y-m')] ?? 0,
            ];
        }

        return $months;
    }
}
