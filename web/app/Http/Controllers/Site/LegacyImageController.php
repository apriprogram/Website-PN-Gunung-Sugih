<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Services\MediaStorage;
use App\Support\MediaUrl;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;

/**
 * Gambar lama di konten HTML (`images/...`, dinormalisasi menjadi `/images/...`) yang tidak ada di folder public.
 * Sebagian file sudah dipindahkan ke server media (uploads/terkini) dengan nama sama → arahkan ke sana.
 * File fisik di public/images tetap dilayani langsung oleh web server sebelum masuk routing.
 */
class LegacyImageController extends Controller
{
    public function __invoke(string $path): RedirectResponse
    {
        $file = basename(str_replace('\\', '/', rawurldecode($path)));

        if ($file === '' || str_starts_with($file, '.') || ! Storage::disk(MediaStorage::DISK)->exists('terkini/'.$file)) {
            abort(404);
        }

        return redirect((string) MediaUrl::for($file, 'terkini'), 301);
    }
}
