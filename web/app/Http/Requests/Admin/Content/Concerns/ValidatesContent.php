<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Content\Concerns;

use App\Rules\LegacyCharset;
use App\Support\LegacyText;

/**
 * Bantuan bersama Form Request modul konten: pesan validasi berbahasa Indonesia, normalisasi isi editor
 * yang "kosong" (mis. `<p><br></p>`), aturan tanggal tayang, dan penyesuaian dengan charset tabel lama
 * (`tb_post`/`tb_pages` = latin1). Aturan charset bersumber dari App\Support\LegacyText.
 */
trait ValidatesContent
{
    /** Rentang tanggal tayang yang masuk akal (kolom datetime; mencegah tahun salah ketik tersimpan diam-diam). */
    protected const DATE_MIN = '2000-01-01';

    protected const DATE_MAX = '2100-12-31';

    /** HTML dari editor dianggap kosong bila tidak ada teks maupun media (gambar, video, tabel). */
    protected function blankHtmlToNull(mixed $html): ?string
    {
        if (! is_string($html)) {
            return null;
        }

        $text = strip_tags($html, '<img><iframe><video><audio><table><embed><object>');
        $text = trim(str_replace(["\u{00A0}", '&nbsp;'], ' ', $text));

        return $text === '' ? null : $html;
    }

    /**
     * Isi HTML untuk kolom latin1: kosong → null; emoji/huruf non-Latin → entitas numerik HTML
     * (tetap tampil sama di browser, tidak ditolak, tidak membuat MySQL error).
     */
    protected function legacyHtml(mixed $html): ?string
    {
        $html = $this->blankHtmlToNull($html);

        return $html === null ? null : LegacyText::encodeForColumn($html, LegacyText::LATIN1);
    }

    /** Aturan teks biasa (judul, ringkasan) untuk kolom latin1. */
    protected function legacyCharset(): LegacyCharset
    {
        return new LegacyCharset(LegacyText::LATIN1);
    }

    /** @return list<string> */
    protected function publishDateRules(): array
    {
        return ['required', 'date_format:Y-m-d', 'after_or_equal:'.self::DATE_MIN, 'before_or_equal:'.self::DATE_MAX];
    }

    /** @return array<string, string|array<string, string>> */
    public function messages(): array
    {
        return [
            'required' => ':Attribute wajib diisi.',
            'string' => ':Attribute harus berupa teks.',
            'integer' => ':Attribute tidak valid.',
            'in' => ':Attribute yang dipilih tidak valid.',
            'date' => ':Attribute bukan tanggal yang valid.',
            'date_format' => ':Attribute bukan tanggal yang valid.',
            'after_or_equal' => ':Attribute paling awal 1 Januari 2000.',
            'before_or_equal' => ':Attribute paling akhir 31 Desember 2100.',
            'boolean' => ':Attribute tidak valid.',
            'array' => ':Attribute tidak valid.',
            'file' => ':Attribute harus berupa berkas.',
            'uploaded' => ':Attribute gagal diunggah. Periksa ukuran berkas lalu coba lagi.',
            'mimes' => ':Attribute harus berformat :values.',
            'extensions' => ':Attribute harus berformat :values.',
            'max' => [
                'string' => ':Attribute maksimal :max karakter.',
                'file' => ':Attribute maksimal :max KB.',
                'array' => 'Maksimal :max berkas sekali unggah.',
                'numeric' => ':Attribute maksimal :max.',
            ],
            'min' => [
                'string' => ':Attribute minimal :min karakter.',
                'file' => ':Attribute minimal :min KB.',
                'array' => 'Pilih minimal :min berkas.',
                'numeric' => ':Attribute minimal :min.',
            ],
        ];
    }
}
