<?php

declare(strict_types=1);

namespace App\Models;

use App\Support\MediaUrl;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Slide hero beranda (tabel `slideshow`), gambar di `uploads/slideshow`.
 *
 * @property int $id
 * @property string|null $judul
 * @property string|null $image
 * @property int|null $sort
 * @property string|null $button
 * @property string|null $desc
 * @property int|null $user_id
 */
class Slide extends Model
{
    protected $table = 'slideshow';

    public $timestamps = false;

    protected $fillable = ['judul', 'image', 'sort', 'button', 'desc', 'user_id', 'date_time'];

    protected $attributes = [
        'sort' => 0,
    ];

    protected function casts(): array
    {
        return [
            'sort' => 'integer',
            'user_id' => 'integer',
            'date_time' => 'datetime',
        ];
    }

    public function imageUrl(): ?string
    {
        return MediaUrl::for($this->image, 'slideshow');
    }

    /** @param Builder<self> $query */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort')->orderByDesc('id');
    }
}
