<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Log aktivitas admin (tabel `activity_records`). Ditulis lewat App\Services\ActivityLogger.
 *
 * @property int $id
 * @property int|null $model_id
 * @property string|null $model_name
 * @property int|null $user_id
 * @property string|null $activity
 * @property \Illuminate\Support\Carbon|null $created_at
 */
class ActivityRecord extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'activity_records';

    protected $fillable = ['model_id', 'model_name', 'user_id', 'activity'];

    protected function casts(): array
    {
        return [
            'model_id' => 'integer',
            'user_id' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'id_user');
    }
}
