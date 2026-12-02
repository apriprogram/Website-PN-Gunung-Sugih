<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site\Concerns;

use Illuminate\Http\Request;

/** Menambah jumlah baca (hits) sekali per sesi per konten agar muat ulang tidak menggelembungkan angka. */
trait CountsViews
{
    private const VIEWED_SESSION_KEY = 'site_viewed';

    protected function isFirstView(Request $request, string $key): bool
    {
        if (! $request->hasSession()) {
            return true;
        }

        $session = $request->session();
        /** @var list<string> $viewed */
        $viewed = (array) $session->get(self::VIEWED_SESSION_KEY, []);
        if (in_array($key, $viewed, true)) {
            return false;
        }

        $viewed[] = $key;
        $session->put(self::VIEWED_SESSION_KEY, array_slice($viewed, -200));

        return true;
    }
}
