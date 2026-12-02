<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PublishStatus;
use App\Support\LegacyText;
use App\Support\MediaUrl;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/**
 * Halaman statis (tabel `tb_pages`), ditautkan dari menu navigasi lewat `menu_navigasi.menu_data`.
 *
 * @property int $id_pages
 * @property int|null $id_menu
 * @property string $judul
 * @property string|null $deskripsi
 * @property string|null $deskripsi_seo
 * @property string|null $image
 * @property int|null $author
 * @property int $status
 * @property int $hits
 */
class Page extends Model
{
    protected $table = 'tb_pages';

    protected $primaryKey = 'id_pages';

    protected $fillable = [
        'id_menu', 'judul', 'deskripsi', 'deskripsi_seo', 'image', 'date_post',
        'last_update', 'author', 'status', 'hits',
    ];

    protected $attributes = [
        'status' => 0,
        'hits' => 0,
    ];

    protected function casts(): array
    {
        return [
            'status' => 'integer',
            'hits' => 'integer',
            'id_menu' => 'integer',
            'author' => 'integer',
            'date_post' => 'datetime',
            'last_update' => 'datetime',
        ];
    }

    public function slug(): string
    {
        return Str::slug($this->judul) ?: 'halaman';
    }

    /** URL publik kanonis. */
    public function url(): string
    {
        return route('pages.show', ['page' => $this->id_pages, 'slug' => $this->slug()]);
    }

    public function imageUrl(): ?string
    {
        return MediaUrl::for($this->image, 'terkini');
    }

    /** @param Builder<self> $query */
    public function scopePublished(Builder $query): void
    {
        $query->where('status', PublishStatus::Publish->value);
    }

    /** @param Builder<self> $query */
    public function scopeSearch(Builder $query, ?string $term): void
    {
        // Tabel ber-charset latin1: buang karakter di luar jangkauannya agar LIKE tidak error (lihat LegacyText).
        $term = LegacyText::forSearch($term, LegacyText::LATIN1);
        if ($term === '') {
            return;
        }

        $query->where(static function (Builder $q) use ($term): void {
            $q->where('judul', 'like', "%{$term}%")->orWhere('deskripsi', 'like', "%{$term}%");
        });
    }

    /** @return HasMany<PageFile, $this> */
    public function files(): HasMany
    {
        return $this->hasMany(PageFile::class, 'id_pages', 'id_pages')->orderByDesc('date_upload');
    }

    /** @return HasMany<NavigationMenu, $this> */
    public function menus(): HasMany
    {
        return $this->hasMany(NavigationMenu::class, 'menu_data', 'id_pages');
    }

    /** @return BelongsTo<User, $this> */
    public function writer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author', 'id_user');
    }
}
