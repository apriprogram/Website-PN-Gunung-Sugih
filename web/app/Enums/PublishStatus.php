<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\HasOptions;

/** Kolom `status` pada `tb_post` dan `tb_pages`. */
enum PublishStatus: int
{
    use HasOptions;

    case Draft = 0;
    case Publish = 1;

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draf',
            self::Publish => 'Terbit',
        };
    }
}
