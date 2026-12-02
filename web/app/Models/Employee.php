<?php

declare(strict_types=1);

namespace App\Models;

use App\Support\LegacyText;
use App\Support\MediaUrl;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Pegawai (tabel `pegawai`), foto di `uploads/pegawai`.
 *
 * @property int $id_pegawai
 * @property string $nama
 * @property string|null $nip
 * @property string|null $gol
 * @property string|null $jabatan
 * @property int|null $kategori_pegawai
 * @property string|null $deskripsi
 * @property string|null $img
 * @property int|null $sort
 * @property string|null $visimisi
 * @property int|null $rolemodel
 */
class Employee extends Model
{
    protected $table = 'pegawai';

    protected $primaryKey = 'id_pegawai';

    public $timestamps = false;

    protected $fillable = ['nama', 'nip', 'gol', 'jabatan', 'kategori_pegawai', 'deskripsi', 'img', 'sort', 'visimisi', 'rolemodel'];

    protected $attributes = [
        'rolemodel' => 0,
        'sort' => 0,
    ];

    protected function casts(): array
    {
        return [
            'kategori_pegawai' => 'integer',
            'sort' => 'integer',
            'rolemodel' => 'integer',
        ];
    }

    public function photoUrl(): ?string
    {
        return MediaUrl::for($this->img, 'pegawai');
    }

    /** @param Builder<self> $query */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort')->orderBy('id_pegawai');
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
            $q->where('nama', 'like', "%{$term}%")
                ->orWhere('nip', 'like', "%{$term}%")
                ->orWhere('jabatan', 'like', "%{$term}%");
        });
    }

    /** @return BelongsTo<EmployeeCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(EmployeeCategory::class, 'kategori_pegawai', 'id');
    }
}
