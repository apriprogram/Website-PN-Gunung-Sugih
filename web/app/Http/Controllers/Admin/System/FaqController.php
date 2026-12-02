<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Enums\FaqCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\System\FaqRequest;
use App\Http\Resources\Admin\FaqResource;
use App\Models\Faq;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/** Tanya jawab (FAQ) per kategori. */
class FaqController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'kategori' => (string) $request->query('kategori', ''),
        ];
        $category = FaqCategory::tryFrom($filters['kategori']);

        $faqs = Faq::query()
            ->select(['id', 'pertanyaan', 'kategori', 'created_at', 'updated_at'])
            ->search($filters['q'])
            ->when($category !== null, static fn ($q) => $q->where('kategori', $category?->value))
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        $perCategory = Faq::query()->selectRaw('kategori, COUNT(*) as total')->groupBy('kategori')->pluck('total', 'kategori');

        return Inertia::render('admin/system/faqs/index', [
            'faqs' => FaqResource::collection($faqs),
            'filters' => $filters,
            'categoryOptions' => FaqCategory::options(),
            'counts' => [
                'all' => (int) $perCategory->sum(),
                ...collect(FaqCategory::cases())->mapWithKeys(static fn (FaqCategory $c): array => [$c->value => (int) ($perCategory[$c->value] ?? 0)])->all(),
            ],
        ]);
    }

    public function show(Faq $faq): FaqResource
    {
        $faq->setRelation('creator', $faq->created_by !== null ? User::query()->find($faq->created_by) : null);

        return FaqResource::make($faq);
    }

    public function create(): Response
    {
        return Inertia::render('admin/system/faqs/form', [
            'faq' => null,
            'categoryOptions' => FaqCategory::options(),
        ]);
    }

    public function store(FaqRequest $request): RedirectResponse
    {
        $faq = Faq::query()->create([
            ...$request->validated(),
            'created_by' => (int) $request->user()?->getAuthIdentifier(),
        ]);

        ActivityLogger::log('faq', $faq->id, 'tambah faq: '.Str::limit($faq->pertanyaan, 150));

        return to_route('admin.faqs.index')->with('success', 'FAQ berhasil ditambahkan.');
    }

    public function edit(Faq $faq): Response
    {
        return Inertia::render('admin/system/faqs/form', [
            'faq' => FaqResource::make($faq)->resolve(),
            'categoryOptions' => FaqCategory::options(),
        ]);
    }

    public function update(FaqRequest $request, Faq $faq): RedirectResponse
    {
        $faq->update([
            ...$request->validated(),
            'created_by' => $faq->created_by ?? (int) $request->user()?->getAuthIdentifier(),
        ]);

        ActivityLogger::log('faq', $faq->id, 'ubah faq: '.Str::limit($faq->pertanyaan, 150));

        return to_route('admin.faqs.index')->with('success', 'FAQ berhasil diperbarui.');
    }

    public function destroy(Faq $faq): RedirectResponse
    {
        $question = $faq->pertanyaan;
        $faq->delete();

        ActivityLogger::log('faq', $faq->id, 'hapus faq: '.Str::limit($question, 150));

        return back()->with('success', 'FAQ berhasil dihapus.');
    }
}
