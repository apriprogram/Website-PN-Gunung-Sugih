<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\ActivityRecord;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/** @mixin ActivityRecord */
class ActivityResource extends JsonResource
{
    /** Label modul untuk nilai `activity_records.model_name` (termasuk nilai dari CMS lama). */
    public const MODULE_LABELS = [
        'post' => 'Berita & Artikel',
        'pengumuman' => 'Pengumuman',
        'pages' => 'Halaman',
        'files' => 'Lampiran halaman',
        'image' => 'Gambar',
        'pegawai' => 'Pegawai',
        'kategori_pegawai' => 'Kategori pegawai',
        'slideshow' => 'Slide beranda',
        'media' => 'Galeri foto',
        'album' => 'Album',
        'video' => 'Video',
        'faq' => 'FAQ',
        'menu' => 'Menu navigasi',
        'sosial_media' => 'Media sosial',
        'call_service' => 'Layanan kontak',
        'zona_integritas' => 'Zona integritas',
        'users' => 'Pengguna',
    ];

    public static function moduleLabel(?string $module): string
    {
        $module = (string) $module;

        return self::MODULE_LABELS[$module] ?? (Str::headline($module) ?: 'Lainnya');
    }

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'module' => $this->model_name,
            'moduleLabel' => self::moduleLabel($this->model_name),
            'modelId' => $this->model_id,
            'activity' => $this->activity,
            'userId' => $this->user_id,
            'user' => $this->whenLoaded('user', fn (): ?array => $this->user instanceof User ? [
                'id' => $this->user->id_user,
                'name' => $this->user->displayName(),
                'username' => $this->user->username,
                'photo' => $this->user->photoUrl(),
            ] : null),
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
