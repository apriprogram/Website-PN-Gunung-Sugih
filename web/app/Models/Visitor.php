<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Statistik kunjungan harian per IP (tabel `visitors`). Ditulis lewat App\Services\VisitorTracker.
 *
 * @property int $id
 * @property string $ip
 * @property string $tanggal
 * @property int $hits
 * @property string|null $online
 */
class Visitor extends Model
{
    protected $table = 'visitors';

    protected $fillable = ['ip', 'tanggal', 'hits', 'online'];

    protected function casts(): array
    {
        return ['hits' => 'integer'];
    }
}
