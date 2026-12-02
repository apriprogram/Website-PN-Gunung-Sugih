<?php

declare(strict_types=1);

namespace App\Rules;

use App\Support\LegacyText;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Tolak teks yang tidak bisa disimpan di kolom legacy ber-charset terbatas (lihat App\Support\LegacyText).
 *
 * Contoh: 'nama' => ['required', 'string', 'max:255', new LegacyCharset(LegacyText::LATIN1)]
 */
final class LegacyCharset implements ValidationRule
{
    public function __construct(private readonly string $charset) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || LegacyText::fitsCharset($value, $this->charset)) {
            return;
        }

        $fail($this->charset === LegacyText::UTF8MB3
            ? ':attribute tidak boleh berisi emoji atau simbol khusus.'
            : ':attribute berisi karakter yang tidak didukung (mis. emoji, huruf non-Latin). Gunakan huruf, angka, dan tanda baca biasa.');
    }
}
