<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\HasOptions;

/** Kolom `group.effect`. */
enum AlbumEffect: string
{
    use HasOptions;

    case None = '0';
    case Slider1 = 'slider1';
    case Slider2 = 'slider2';

    public function label(): string
    {
        return match ($this) {
            self::None => 'Grid',
            self::Slider1 => 'Slider 1',
            self::Slider2 => 'Slider 2',
        };
    }
}
