<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\VideoStatus;
use App\Support\YouTube;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Video YouTube (tabel `video`). Kolom `source` menyimpan ID video (data lama kadang berupa URL).
 *
 * @property int $id
 * @property string|null $title
 * @property string|null $content
 * @property string|null $source
 * @property int $hit
 * @property string $status
 */
class Video extends Model
{
    protected $table = 'video';

    public $timestamps = false;

    protected $fillable = ['date', 'title', 'content', 'source', 'hit', 'status', 'entry_by', 'entry_ip'];

    protected $attributes = [
        'hit' => 0,
        'status' => 'Show',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'datetime',
            'hit' => 'integer',
        ];
    }

    public function youtubeId(): string
    {
        return YouTube::idFrom($this->source);
    }

    /** @param Builder<self> $query */
    public function scopeVisible(Builder $query): void
    {
        $query->where('status', VideoStatus::Show->value);
    }

    /** @param Builder<self> $query */
    public function scopeLatestFirst(Builder $query): void
    {
        $query->orderByDesc('date')->orderByDesc('id');
    }
}
