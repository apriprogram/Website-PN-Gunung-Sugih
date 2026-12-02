<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Resources\Site\VideoResource;
use App\Models\Video;
use App\Support\LegacyText;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Galeri video YouTube (status Show). */
class VideoController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = ['q' => mb_substr(trim((string) $request->query('q', '')), 0, 100)];

        // Tabel `video` ber-charset utf8mb3: buang karakter di luar jangkauan (mis. emoji) sebelum LIKE.
        $term = LegacyText::forSearch($filters['q'], LegacyText::UTF8MB3);

        $videos = Video::query()
            ->visible()
            ->when($term !== '', static fn ($query) => $query->where('title', 'like', '%'.$term.'%'))
            ->latestFirst()
            ->paginate(12, ['id', 'title', 'content', 'source', 'date'])
            ->withQueryString();

        return Inertia::render('site/videos/index', [
            'videos' => VideoResource::collection($videos),
            'filters' => $filters,
        ]);
    }
}
