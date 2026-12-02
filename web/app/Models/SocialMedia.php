<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Akun media sosial resmi (tabel `sosial_media`, satu baris dengan id = 1).
 *
 * @property int $id
 * @property string|null $facebook
 * @property string|null $twitter
 * @property string|null $instagram
 * @property string|null $youtube
 */
class SocialMedia extends Model
{
    public const SINGLETON_ID = 1;

    protected $table = 'sosial_media';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = ['facebook', 'twitter', 'instagram', 'youtube'];

    /** Baris tunggal id=1; bila belum ada, instance baru (belum tersimpan) dengan id=1. */
    public static function current(): self
    {
        $model = self::query()->find(self::SINGLETON_ID);
        if ($model instanceof self) {
            return $model;
        }

        $model = new self();
        $model->forceFill(['id' => self::SINGLETON_ID]);

        return $model;
    }

    /**
     * Tautan yang benar-benar berisi URL (nilai lama "#" dianggap kosong).
     *
     * @return array<string, string>
     */
    public function links(): array
    {
        $links = [];
        foreach (['facebook', 'instagram', 'youtube', 'twitter'] as $network) {
            $url = trim((string) $this->{$network});
            if ($url !== '' && $url !== '#') {
                $links[$network] = $url;
            }
        }

        return $links;
    }
}
