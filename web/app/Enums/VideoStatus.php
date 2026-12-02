<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\HasOptions;

/** Kolom enum `video.status`. */
enum VideoStatus: string
{
    use HasOptions;

    case Show = 'Show';
    case Hide = 'Hide';

    public function label(): string
    {
        return match ($this) {
            self::Show => 'Tampil',
            self::Hide => 'Disembunyikan',
        };
    }
}
