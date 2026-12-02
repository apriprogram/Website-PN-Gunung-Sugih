<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Kategori pegawai (tabel `kategori_pegawai`), mis. Pimpinan, Hakim, Kepaniteraan.
 *
 * @property int $id
 * @property string $title
 * @property int|null $sort
 */
class EmployeeCategory extends Model
{
    protected $table = 'kategori_pegawai';

    public $timestamps = false;

    protected $fillable = ['title', 'sort'];

    protected function casts(): array
    {
        return ['sort' => 'integer'];
    }

    /** @param Builder<self> $query */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort')->orderBy('id');
    }

    /** @return HasMany<Employee, $this> */
    public function employees(): HasMany
    {
        return $this->hasMany(Employee::class, 'kategori_pegawai', 'id');
    }
}
