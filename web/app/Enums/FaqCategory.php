<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\HasOptions;

/** Kolom enum `faq.kategori`. */
enum FaqCategory: string
{
    use HasOptions;

    case Umum = 'umum';
    case Pidana = 'pidana';
    case Perdata = 'perdata';
    case Persidangan = 'persidangan';

    public function label(): string
    {
        return match ($this) {
            self::Umum => 'Umum',
            self::Pidana => 'Pidana',
            self::Perdata => 'Perdata',
            self::Persidangan => 'Persidangan',
        };
    }
}
