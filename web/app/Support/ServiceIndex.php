<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Indeks Pelayanan Publik (IKM, IPAK, SPKP) per triwulan. Diisi admin di Site Setting › Indeks Pelayanan Publik,
 * disimpan di SiteSettings (`service_index`) karena skema database lama tidak diubah.
 *
 * Skala nilai 1–4 (rata-rata tertimbang hasil survei), ditampilkan juga sebagai persen (nilai ÷ 4 × 100).
 * Kategori mutu IKM/SPKP mengikuti PermenPAN-RB No. 14 Tahun 2017; IPAK memakai rentang yang lazim dipakai
 * pengadilan (Sangat Bersih ≥ 3,26).
 */
final class ServiceIndex
{
    public const SETTINGS_KEY = 'service_index';

    /** @var array<string, array{label: string, short: string, description: string}> */
    public const TYPES = [
        'ikm' => [
            'label' => 'Indeks Kepuasan Masyarakat',
            'short' => 'IKM',
            'description' => 'Tingkat kepuasan pengguna layanan terhadap pelayanan pengadilan.',
        ],
        'ipak' => [
            'label' => 'Indeks Persepsi Anti Korupsi',
            'short' => 'IPAK',
            'description' => 'Persepsi pengguna layanan terhadap praktik bebas pungli, suap, dan gratifikasi.',
        ],
        'spkp' => [
            'label' => 'Survei Persepsi Kualitas Pelayanan',
            'short' => 'SPKP',
            'description' => 'Penilaian pengguna terhadap kualitas pelayanan (sarana, prosedur, petugas).',
        ],
    ];

    /** 9 unsur Survei Kepuasan Masyarakat (PermenPAN-RB No. 14 Tahun 2017). */
    public const ELEMENTS = [
        'Persyaratan',
        'Sistem, mekanisme, dan prosedur',
        'Waktu penyelesaian',
        'Biaya / tarif',
        'Produk spesifikasi jenis pelayanan',
        'Kompetensi pelaksana',
        'Perilaku pelaksana',
        'Penanganan pengaduan, saran, dan masukan',
        'Sarana dan prasarana',
    ];

    /** Batas bawah nilai (skala 4) per kategori, dari tertinggi. */
    private const GRADES = [
        'ikm' => [[3.5324, 'A', 'Sangat Baik'], [3.0644, 'B', 'Baik'], [2.60, 'C', 'Kurang Baik'], [1.0, 'D', 'Tidak Baik']],
        'spkp' => [[3.5324, 'A', 'Sangat Baik'], [3.0644, 'B', 'Baik'], [2.60, 'C', 'Kurang Baik'], [1.0, 'D', 'Tidak Baik']],
        'ipak' => [[3.26, 'A', 'Sangat Bersih'], [2.51, 'B', 'Bersih'], [1.76, 'C', 'Kurang Bersih'], [1.0, 'D', 'Tidak Bersih']],
    ];

    /** @return array{grade: string, label: string} */
    public static function category(string $type, float $score): array
    {
        foreach (self::GRADES[$type] ?? self::GRADES['ikm'] as [$min, $grade, $label]) {
            if ($score >= $min) {
                return ['grade' => $grade, 'label' => $label];
            }
        }

        return ['grade' => 'D', 'label' => self::GRADES[$type][3][2] ?? 'Tidak Baik'];
    }

    /**
     * Data mentah tersimpan (sudah dirapikan).
     *
     * @return array{survey_urls: array<string, string>, entries: list<array<string, mixed>>}
     */
    public static function stored(): array
    {
        $raw = SiteSettings::all()[self::SETTINGS_KEY] ?? [];
        $raw = is_array($raw) ? $raw : [];

        $urls = [];
        foreach (array_keys(self::TYPES) as $type) {
            $urls[$type] = trim((string) ($raw['survey_urls'][$type] ?? ''));
        }

        $entries = [];
        foreach ((array) ($raw['entries'] ?? []) as $entry) {
            if (is_array($entry) && isset(self::TYPES[$entry['type'] ?? ''])) {
                $entries[] = self::normalize($entry);
            }
        }

        return ['survey_urls' => $urls, 'entries' => self::sort($entries)];
    }

    /** @param array{survey_urls: array<string, string>, entries: list<array<string, mixed>>} $data */
    public static function save(array $data): void
    {
        SiteSettings::put([self::SETTINGS_KEY => [
            'survey_urls' => $data['survey_urls'],
            'entries' => self::sort(array_map(self::normalize(...), $data['entries'])),
        ]]);
        SiteCache::flush();
    }

    /**
     * Data siap tampil di website: per jenis indeks, entri terurut + entri terbaru, sebelumnya, dan kategori.
     *
     * @return array{types: list<array<string, mixed>>, elements: list<string>, hasData: bool}
     */
    public static function forSite(): array
    {
        $stored = self::stored();
        $types = [];
        foreach (self::TYPES as $type => $meta) {
            $entries = array_values(array_filter($stored['entries'], static fn (array $e): bool => $e['type'] === $type));
            $entries = array_map(static fn (array $e): array => $e + [
                'percent' => round($e['score'] / 4 * 100, 2),
                'category' => self::category($type, $e['score']),
            ], $entries);

            $count = count($entries);
            $types[] = $meta + [
                'key' => $type,
                'surveyUrl' => $stored['survey_urls'][$type] !== '' ? $stored['survey_urls'][$type] : null,
                'entries' => $entries,
                'latest' => $count > 0 ? $entries[$count - 1] : null,
                'previous' => $count > 1 ? $entries[$count - 2] : null,
            ];
        }

        return [
            'types' => $types,
            'elements' => self::ELEMENTS,
            'hasData' => $stored['entries'] !== [],
        ];
    }

    /** @param array<string, mixed> $entry @return array<string, mixed> */
    private static function normalize(array $entry): array
    {
        $int = static fn (mixed $value): ?int => $value === null || $value === '' ? null : max(0, (int) $value);
        $url = static fn (mixed $value): ?string => is_string($value) && trim($value) !== '' ? trim($value) : null;

        $elements = [];
        if (($entry['type'] ?? '') === 'ikm') {
            foreach (array_slice(array_values((array) ($entry['elements'] ?? [])), 0, count(self::ELEMENTS)) as $value) {
                $elements[] = $value === null || $value === '' ? null : round(min(4, max(1, (float) $value)), 2);
            }
        }

        return [
            'type' => (string) $entry['type'],
            'year' => (int) $entry['year'],
            'quarter' => min(4, max(1, (int) $entry['quarter'])),
            'score' => round(min(4, max(1, (float) $entry['score'])), 2),
            'respondents' => $int($entry['respondents'] ?? null),
            'male' => $int($entry['male'] ?? null),
            'female' => $int($entry['female'] ?? null),
            'elements' => array_pad($elements, ($entry['type'] ?? '') === 'ikm' ? count(self::ELEMENTS) : 0, null),
            'reportUrl' => $url($entry['reportUrl'] ?? null),
            'followUpUrl' => $url($entry['followUpUrl'] ?? null),
        ];
    }

    /** @param list<array<string, mixed>> $entries @return list<array<string, mixed>> */
    private static function sort(array $entries): array
    {
        usort($entries, static fn (array $a, array $b): int => [$a['type'], $a['year'], $a['quarter']] <=> [$b['type'], $b['year'], $b['quarter']]);

        return array_values($entries);
    }
}
