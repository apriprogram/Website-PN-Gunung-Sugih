<?php

declare(strict_types=1);

namespace App\Models;

use App\Support\MediaUrl;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Foto galeri (tabel `tb_media`), gambar di `uploads/galeri`. Kolom `group` = id album.
 *
 * @property int $id_media
 * @property int $group
 * @property string|null $title
 * @property string|null $image
 * @property string|null $description
 * @property string|null $link
 */
class GalleryItem extends Model
{
    protected $table = 'tb_media';

    protected $primaryKey = 'id_media';

    public $timestamps = false;

    protected $fillable = ['group', 'title', 'image', 'description', 'date_upload', 'author', 'id_post', 'link'];

    protected $attributes = [
        'group' => 0,
        'id_post' => 0,
    ];

    protected function casts(): array
    {
        return [
            'group' => 'integer',
            'author' => 'integer',
            'date_upload' => 'datetime',
        ];
    }

    public function imageUrl(): ?string
    {
        return MediaUrl::for($this->image, 'galeri');
    }

    /** @return BelongsTo<Album, $this> */
    public function album(): BelongsTo
    {
        return $this->belongsTo(Album::class, 'group', 'id');
    }
}
