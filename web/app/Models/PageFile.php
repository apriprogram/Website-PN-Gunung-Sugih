<?php

declare(strict_types=1);

namespace App\Models;

use App\Support\MediaUrl;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Lampiran dokumen halaman (tabel `tb_files`), file di `uploads/dokumen`.
 *
 * @property int $id_files
 * @property int $id_pages
 * @property string $nm_files
 * @property \Illuminate\Support\Carbon|null $date_upload
 */
class PageFile extends Model
{
    protected $table = 'tb_files';

    protected $primaryKey = 'id_files';

    public $timestamps = false;

    protected $fillable = ['id_pages', 'nm_files', 'date_upload'];

    protected function casts(): array
    {
        return [
            'id_pages' => 'integer',
            'date_upload' => 'datetime',
        ];
    }

    public function url(): ?string
    {
        return MediaUrl::for($this->nm_files, 'dokumen');
    }

    /** @return BelongsTo<Page, $this> */
    public function page(): BelongsTo
    {
        return $this->belongsTo(Page::class, 'id_pages', 'id_pages');
    }
}
