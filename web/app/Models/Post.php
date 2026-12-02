<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PostCategory;
use App\Enums\PublishStatus;
use App\Support\LegacyText;
use App\Support\MediaUrl;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Berita, artikel, dan pengumuman (tabel `tb_post`).
 * Berita/artikel: kategori 1–2, gambar di `uploads/terkini`.
 * Pengumuman: kategori 4–11 (data lama bisa NULL), lampiran di `uploads/publikasi`.
 *
 * @property int $id_post
 * @property string $title
 * @property string|null $title_slug
 * @property string|null $deskripsi
 * @property int|null $kategori
 * @property string|null $deskripsi_seo
 * @property string|null $image
 * @property int|null $author
 * @property \Illuminate\Support\Carbon|null $date_post
 * @property \Illuminate\Support\Carbon|null $last_update
 * @property int $status
 * @property int $hits
 */
class Post extends Model
{
    protected $table = 'tb_post';

    protected $primaryKey = 'id_post';

    protected $fillable = [
        'title', 'title_slug', 'deskripsi', 'kategori', 'deskripsi_seo', 'image',
        'author', 'date_post', 'last_update', 'status', 'hits', 'id_galeri',
    ];

    protected $attributes = [
        'status' => 0,
        'hits' => 0,
        'id_galeri' => 0,
    ];

    protected function casts(): array
    {
        return [
            'kategori' => 'integer',
            'status' => 'integer',
            'hits' => 'integer',
            'id_galeri' => 'integer',
            'author' => 'integer',
            'date_post' => 'datetime',
            'last_update' => 'datetime',
        ];
    }

    public function category(): ?PostCategory
    {
        return $this->kategori === null ? null : PostCategory::tryFrom($this->kategori);
    }

    public function isNews(): bool
    {
        return in_array($this->kategori, PostCategory::newsValues(), true);
    }

    /** Folder media sesuai jenis post. */
    public function mediaFolder(): string
    {
        return $this->isNews() ? 'terkini' : 'publikasi';
    }

    public function imageUrl(): ?string
    {
        return MediaUrl::for($this->image, $this->mediaFolder());
    }

    /** @param Builder<self> $query */
    public function scopePublished(Builder $query): void
    {
        $query->where('status', PublishStatus::Publish->value);
    }

    /** Berita & artikel. @param Builder<self> $query */
    public function scopeNews(Builder $query): void
    {
        $query->whereIn('kategori', PostCategory::newsValues());
    }

    /** Pengumuman: semua kategori selain berita/artikel, termasuk data lama tanpa kategori. @param Builder<self> $query */
    public function scopeAnnouncements(Builder $query): void
    {
        $query->where(static function (Builder $q): void {
            $q->whereNotIn('kategori', PostCategory::newsValues())->orWhereNull('kategori');
        });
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
            $q->where('title', 'like', "%{$term}%")->orWhere('deskripsi', 'like', "%{$term}%");
        });
    }

    /** @param Builder<self> $query */
    public function scopeLatestFirst(Builder $query): void
    {
        $query->orderByDesc('date_post')->orderByDesc('id_post');
    }

    /** @return BelongsTo<User, $this> */
    public function writer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author', 'id_user');
    }

    /** @return BelongsTo<Album, $this> */
    public function album(): BelongsTo
    {
        return $this->belongsTo(Album::class, 'id_galeri', 'id');
    }
}
