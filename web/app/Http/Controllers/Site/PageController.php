<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Concerns\CountsViews;
use App\Http\Controllers\Site\Concerns\RendersNotFound;
use App\Http\Controllers\Site\Support\SiteNavigation;
use App\Http\Resources\Site\PageResource;
use App\Models\Page;
use App\Support\Seo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Halaman statis (tb_pages) dan URL halaman website lama. */
class PageController extends Controller
{
    use CountsViews;
    use RendersNotFound;

    public function __construct(private readonly SiteNavigation $navigation) {}

    public function show(Request $request, int $page, ?string $slug = null): Response
    {
        $model = Page::query()
            ->published()
            ->with('files')
            ->find($page, ['id_pages', 'judul', 'deskripsi', 'deskripsi_seo', 'image', 'date_post', 'last_update', 'hits', 'status']);

        if ($model === null) {
            $this->notFound();
        }

        if ($this->isFirstView($request, 'page:'.$model->id_pages)) {
            Page::query()->whereKey($model->id_pages)->toBase()->increment('hits');
            $model->hits = (int) $model->hits + 1;
        }

        $match = '/halaman/'.$model->id_pages;

        return Inertia::render('site/pages/show', [
            'seo' => Seo::forPage($model),
            'page' => PageResource::make($model)->resolve(),
            'breadcrumbs' => $this->navigation->trail($match),
            'section' => $this->navigation->section($match),
        ]);
    }

    /** URL lama /page/{md5(id) atau id}. */
    public function legacy(string $key): RedirectResponse
    {
        return $this->redirectToPage($key);
    }

    /** URL lama /{bagian}/{slug}/{md5(id) atau id}, mis. /tentang-pengadilan/visi-misi/c81e728d…. */
    public function legacySection(string $section, string $slug, string $id): RedirectResponse
    {
        return $this->redirectToPage($id);
    }

    private function redirectToPage(string $key): RedirectResponse
    {
        $id = $this->navigation->pageIdFromKey($key);
        if ($id === null) {
            $this->notFound();
        }

        return redirect($this->navigation->pageUrl($id), 301);
    }
}
