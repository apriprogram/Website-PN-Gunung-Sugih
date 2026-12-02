<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site\Concerns;

use Illuminate\Http\Exceptions\HttpResponseException;
use Inertia\Inertia;

/** Halaman 404 ramah (bergaya website) untuk data yang tidak ada atau masih draf. */
trait RendersNotFound
{
    protected function notFound(string $title = 'Halaman tidak ditemukan', ?string $message = null): never
    {
        $response = Inertia::render('site/not-found', [
            'title' => $title,
            'message' => $message ?? 'Konten yang Anda cari tidak tersedia, sudah dipindahkan, atau belum dipublikasikan.',
        ])->toResponse(request())->setStatusCode(404);

        throw new HttpResponseException($response);
    }
}
