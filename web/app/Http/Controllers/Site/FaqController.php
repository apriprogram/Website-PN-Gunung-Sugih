<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Enums\FaqCategory;
use App\Http\Controllers\Controller;
use App\Http\Resources\Site\FaqResource;
use App\Models\Faq;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Tanya jawab. Datanya sedikit, jadi filter kategori & pencarian dilakukan di browser. */
class FaqController extends Controller
{
    public function index(Request $request): Response
    {
        $faqs = Faq::query()->orderBy('id')->get(['id', 'pertanyaan', 'jawaban', 'kategori']);
        $counts = $faqs->countBy('kategori');
        $category = FaqCategory::tryFrom((string) $request->query('kategori', ''));

        return Inertia::render('site/faq/index', [
            'faqs' => FaqResource::collection($faqs)->resolve(),
            'categories' => array_map(static fn (array $option): array => [
                ...$option,
                'count' => (int) ($counts[$option['value']] ?? 0),
            ], FaqCategory::options()),
            'filters' => [
                'q' => mb_substr(trim((string) $request->query('q', '')), 0, 100),
                'kategori' => $category?->value ?? '',
            ],
        ]);
    }
}
