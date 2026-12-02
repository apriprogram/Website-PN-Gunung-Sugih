<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\HasOptions;

/** Kolom `pegawai.rolemodel`. */
enum RoleModelType: int
{
    use HasOptions;

    case None = 0;
    case RoleModel = 1;
    case AgenPerubahan = 2;

    public function label(): string
    {
        return match ($this) {
            self::None => 'Tidak ada',
            self::RoleModel => 'Role Model',
            self::AgenPerubahan => 'Agen Perubahan',
        };
    }
}
