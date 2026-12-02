<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Riwayat login (tabel `login_record`). Kolom IP bernama `id_address` dan `created_at` bertipe varchar.
 *
 * @property int $id
 * @property int $user_id
 * @property string|null $id_address
 * @property string|null $user_agent
 * @property string|null $created_at
 */
class LoginRecord extends Model
{
    protected $table = 'login_record';

    public $timestamps = false;

    protected $fillable = ['user_id', 'id_address', 'user_agent', 'created_at'];
}
