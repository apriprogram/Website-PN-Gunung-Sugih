<?php

declare(strict_types=1);

namespace App\Models;

use App\Support\MediaUrl;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

/**
 * Pengguna panel admin (tabel legacy `tb_users`).
 *
 * Password lama berupa SHA-1 dan otomatis diganti ke bcrypt saat pengguna berhasil login
 * (lihat App\Support\LegacyPassword). Tabel tidak punya kolom remember_token.
 *
 * @property int $id_user
 * @property string $username
 * @property string $email
 * @property string|null $full_name
 * @property int $privillage
 * @property int $status
 * @property \Illuminate\Support\Carbon|null $last_login
 * @property string|null $foto
 */
class User extends Authenticatable
{
    use Notifiable;

    protected $table = 'tb_users';

    protected $primaryKey = 'id_user';

    public $timestamps = false;

    protected $fillable = ['username', 'password', 'email', 'full_name', 'privillage', 'status', 'last_login', 'foto'];

    protected $hidden = ['password'];

    protected $attributes = [
        'privillage' => 1,
        'status' => 1,
    ];

    protected function casts(): array
    {
        return [
            'privillage' => 'integer',
            'status' => 'integer',
            'last_login' => 'datetime',
        ];
    }

    public function getRememberTokenName(): string
    {
        return '';
    }

    public function displayName(): string
    {
        return $this->full_name ?: $this->username;
    }

    public function photoUrl(): ?string
    {
        return MediaUrl::for($this->foto, 'users');
    }

    public function isActive(): bool
    {
        return $this->status === 1;
    }

    /** @param Builder<self> $query */
    public function scopeActive(Builder $query): void
    {
        $query->where('status', 1);
    }

    /** @return HasMany<ActivityRecord, $this> */
    public function activities(): HasMany
    {
        return $this->hasMany(ActivityRecord::class, 'user_id', 'id_user');
    }
}
