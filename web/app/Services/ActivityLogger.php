<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\ActivityRecord;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

/**
 * Mencatat aktivitas admin ke tabel `activity_records` (format kompatibel dengan CMS lama).
 *
 * Contoh: ActivityLogger::log('post', $post->id_post, 'publish post: Judul berita');
 * Nilai `model_name` yang dipakai: post, pengumuman, pages, files, pegawai, kategori_pegawai,
 * slideshow, media, album, video, faq, menu, sosial_media, call_service, zona_integritas, users.
 */
final class ActivityLogger
{
    public static function log(string $modelName, ?int $modelId, string $activity): void
    {
        ActivityRecord::query()->create([
            'model_name' => $modelName,
            'model_id' => $modelId ?? 0,
            'user_id' => Auth::id(),
            'activity' => Str::limit($activity, 250, ''),
        ]);
    }
}
