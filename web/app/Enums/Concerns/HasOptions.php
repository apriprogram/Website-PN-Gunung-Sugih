<?php

declare(strict_types=1);

namespace App\Enums\Concerns;

trait HasOptions
{
    /**
     * Daftar pilihan untuk select/filter di frontend.
     *
     * @return list<array{value: int|string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            static fn (self $case): array => ['value' => $case->value, 'label' => $case->label()],
            self::cases(),
        );
    }

    public static function labelFor(int|string|null $value): ?string
    {
        if ($value === null) {
            return null;
        }

        return self::tryFrom($value)?->label();
    }
}
