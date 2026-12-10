<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\System;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/**
 * Tombol "Media Drive" di sidebar: membuka media manager (media.pn-gunungsugih.go.id)
 * dengan token sekali pakai bertanda tangan HMAC. Media manager menolak akses tanpa token
 * ini, sehingga pengguna harus login ke CMS terlebih dahulu.
 */
class MediaDriveController extends Controller
{
    /** Masa berlaku token (detik). */
    private const TTL = 120;

    public function __invoke(Request $request): RedirectResponse
    {
        $secret = (string) config('pngs.media_drive.secret');
        abort_if($secret === '', 503, 'Media Drive belum dikonfigurasi (MEDIA_DRIVE_SECRET).');

        $user = $request->user();
        $payload = rtrim(strtr(base64_encode((string) json_encode([
            'uid' => $user->getKey(),
            'name' => $user->displayName(),
            'exp' => time() + self::TTL,
            'nonce' => bin2hex(random_bytes(8)),
        ])), '+/', '-_'), '=');
        $token = $payload.'.'.hash_hmac('sha256', $payload, $secret);

        return redirect()->away(rtrim((string) config('pngs.media_drive.url'), '/').'/?sso='.$token);
    }
}
