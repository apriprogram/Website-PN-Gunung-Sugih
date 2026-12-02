<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Menu navigasi website (tabel `menu_navigasi`), pohon lewat `parent_id` (0 = menu utama).
 * Prioritas tautan: `menu_external_link` → halaman `menu_data` → slug. Lihat App\Support\MenuUrl.
 *
 * @property int $id
 * @property int $parent_id
 * @property string $menu_name
 * @property string|null $menu_slug
 * @property int|null $menu_data
 * @property string|null $menu_external_link
 * @property int $new_tab
 * @property int $menu_status
 */
class NavigationMenu extends Model
{
    protected $table = 'menu_navigasi';

    protected $fillable = [
        'parent_id', 'menu_name', 'menu_slug', 'menu_type', 'menu_data', 'menu_external_link',
        'new_tab', 'menu_status', 'menu_date', 'menu_icon',
    ];

    protected $attributes = [
        'parent_id' => 0,
        'menu_data' => 0,
        'new_tab' => 0,
        'menu_status' => 1,
    ];

    protected function casts(): array
    {
        return [
            'parent_id' => 'integer',
            'menu_data' => 'integer',
            'new_tab' => 'integer',
            'menu_status' => 'integer',
            'menu_date' => 'datetime',
        ];
    }

    /** @param Builder<self> $query */
    public function scopeActive(Builder $query): void
    {
        $query->where('menu_status', 1);
    }

    /** @param Builder<self> $query */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('parent_id')->orderBy('id');
    }

    /** @return HasMany<self, $this> */
    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id', 'id')->orderBy('id');
    }

    /** @return BelongsTo<self, $this> */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id', 'id');
    }

    /** @return BelongsTo<Page, $this> */
    public function page(): BelongsTo
    {
        return $this->belongsTo(Page::class, 'menu_data', 'id_pages');
    }
}
