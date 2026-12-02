<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Tanya jawab (tabel `faq`). Jawaban berupa HTML.
 *
 * @property int $id
 * @property string $pertanyaan
 * @property string|null $jawaban
 * @property string $kategori
 * @property int|null $created_by
 */
class Faq extends Model
{
    protected $table = 'faq';

    protected $fillable = ['pertanyaan', 'jawaban', 'kategori', 'created_by'];

    protected function casts(): array
    {
        return ['created_by' => 'integer'];
    }

    /** @param Builder<self> $query */
    public function scopeSearch(Builder $query, ?string $term): void
    {
        $term = trim((string) $term);
        if ($term === '') {
            return;
        }

        $query->where(static function (Builder $q) use ($term): void {
            $q->where('pertanyaan', 'like', "%{$term}%")->orWhere('jawaban', 'like', "%{$term}%");
        });
    }
}
