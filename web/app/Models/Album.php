<?php

declare(strict_types=1);

namespace App\Models;

use App\Services\InnovationService;
use App\Services\QuickLinkService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Str;

/**
 * Album galeri (tabel `group`).
 *
 * @property int $id
 * @property string $nama
 * @property int $status
 * @property string|null $position
 * @property string|null $effect
 * @property int|null $sort
 */
class Album extends Model
{
    protected $table = 'group';

    public $timestamps = false;

    protected $fillable = ['nama', 'status', 'position', 'effect', 'sort'];

    protected $attributes = [
        'status' => 1,
        'position' => '0',
        'effect' => '0',
        'sort' => 0,
    ];

    protected function casts(): array
    {
        return [
            'status' => 'integer',
            'sort' => 'integer',
        ];
    }

    public function slug(): string
    {
        return Str::slug($this->nama) ?: 'album';
    }

    /** @param Builder<self> $query */
    public function scopeVisible(Builder $query): void
    {
        $query->where('status', 1);
    }

    /**
     * Album galeri biasa: tanpa album khusus sistem (mis. penyimpanan Inovasi Satker).
     *
     * @param Builder<self> $query
     */
    public function scopeGallery(Builder $query): void
    {
        $query->where(static fn (Builder $q) => $q->whereNull('position')->orWhereNotIn('position', [InnovationService::ALBUM_POSITION, QuickLinkService::ALBUM_POSITION]));
    }

    /** @param Builder<self> $query */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort')->orderByDesc('id');
    }

    /** @return HasMany<GalleryItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(GalleryItem::class, 'group', 'id')->orderByDesc('date_upload')->orderByDesc('id_media');
    }

    /** Foto terbaru sebagai sampul album. @return HasOne<GalleryItem, $this> */
    public function cover(): HasOne
    {
        return $this->hasOne(GalleryItem::class, 'group', 'id')->latestOfMany('id_media');
    }
}
