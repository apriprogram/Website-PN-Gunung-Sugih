<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site\Support;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

/**
 * Jadwal sidang dari database SIPP (koneksi `sipp`, hanya SELECT): `jadwalsidangweb` + `dataumumweb`.
 * Hasil per tanggal di-cache singkat. Bila koneksi SIPP gagal, `available = false` sehingga tampilan
 * menampilkan tautan ke SIPP alih-alih error.
 */
final class CourtSchedule
{
    public const CACHE_PREFIX = 'site:schedule:';

    private const TTL_MINUTES = 10;

    private const FAILURE_TTL_MINUTES = 1;

    private const MAX_ROWS = 300;

    /** Kode klasifikasi pada nomor perkara (mis. 12/Pid.B/2026/PN Gns) → label. Urutan: paling spesifik dulu. */
    private const CLASSIFICATIONS = [
        'Pid.Sus-Anak' => 'Pidana Anak',
        'Pid.Sus' => 'Pidana Khusus',
        'Pid.Pra' => 'Praperadilan',
        'Pid.B' => 'Pidana Biasa',
        'Pid.C' => 'Pidana Cepat',
        'Pid.S' => 'Pidana Singkat',
        'Pid' => 'Pidana',
        'Pdt.G.S' => 'Gugatan Sederhana',
        'Pdt.G' => 'Perdata Gugatan',
        'Pdt.Plw' => 'Perlawanan',
        'Pdt.P' => 'Perdata Permohonan',
        'Pdt.Bth' => 'Bantahan',
        'Pdt' => 'Perdata',
    ];

    /** Tanggal dari query `tanggal=YYYY-MM-DD`; nilai kosong/tidak valid = hari ini. */
    public static function dateFrom(mixed $value): CarbonImmutable
    {
        $today = CarbonImmutable::today();
        if (! is_string($value) || preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $value, $m) !== 1 || ! checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
            return $today;
        }

        $date = CarbonImmutable::createFromFormat('!Y-m-d', $value);

        // Batasi rentang agar tidak dipakai untuk memindai seluruh arsip SIPP.
        return $date === false || $date->lt(self::earliest()) || $date->gt(self::latest()) ? $today : $date;
    }

    /** Batas bawah tanggal yang dapat dipilih (2 tahun ke belakang). */
    private static function earliest(): CarbonImmutable
    {
        return CarbonImmutable::today()->subYears(2);
    }

    /** Batas atas tanggal yang dapat dipilih (1 tahun ke depan). */
    private static function latest(): CarbonImmutable
    {
        return CarbonImmutable::today()->addYear();
    }

    /**
     * `previousDate`/`nextDate` = tanggal berjadwal terdekat sebelum/sesudah tanggal terpilih (dalam rentang yang dapat
     * dipilih), hanya diisi bila tanggal terpilih tidak memiliki jadwal.
     *
     * @return array{date: string, available: bool, items: list<array<string, mixed>>, previousDate: string|null, nextDate: string|null, sippUrl: string}
     */
    public function forDate(CarbonImmutable $date): array
    {
        $key = self::CACHE_PREFIX.$date->toDateString();
        $cached = Cache::get($key);
        if (is_array($cached)) {
            return $cached;
        }

        $result = [
            'date' => $date->toDateString(),
            'available' => true,
            'items' => [],
            'previousDate' => null,
            'nextDate' => null,
            'sippUrl' => (string) config('pngs.sipp.hearing_schedule'),
        ];

        try {
            $result['items'] = $this->query($date);
            if ($result['items'] === []) {
                [$result['previousDate'], $result['nextDate']] = $this->nearestDates($date);
            }
        } catch (Throwable $e) {
            Log::warning('Jadwal sidang: koneksi SIPP gagal', ['error' => $e->getMessage()]);
            $result['available'] = false;
        }

        Cache::put($key, $result, now()->addMinutes($result['available'] ? self::TTL_MINUTES : self::FAILURE_TTL_MINUTES));

        return $result;
    }

    /** @return list<array<string, mixed>> */
    private function query(CarbonImmutable $date): array
    {
        $rows = DB::connection('sipp')
            ->table('jadwalsidangweb as a')
            ->leftJoin('dataumumweb as b', 'b.IDPerkara', '=', 'a.IDPerkara')
            ->where('a.tglSidang', $date->toDateString())
            ->orderBy('a.jamSidang')
            ->orderBy('a.ID')
            ->limit(self::MAX_ROWS)
            ->get([
                'a.ID', 'a.IDPerkara', 'a.tglSidang', 'a.jamSidang', 'a.agenda', 'a.ruangan', 'a.sidangKeliling', 'a.ditunda',
                'b.noPerkara', 'b.jenisPerkara', 'b.dipublikasikan', 'b.pihakKedua',
            ]);

        return $rows->map(fn (object $row): array => [
            'id' => $row->ID.'-'.$row->IDPerkara,
            'date' => (string) $row->tglSidang,
            'time' => $row->jamSidang ? substr((string) $row->jamSidang, 0, 5) : null,
            'caseNumber' => $this->text($row->noPerkara) ?? 'Nomor perkara tidak tersedia',
            'caseType' => $this->text($row->jenisPerkara),
            'classification' => $this->classification((string) $row->noPerkara),
            'agenda' => $this->text($row->agenda),
            'room' => $this->text($row->ruangan),
            'mobile' => strtoupper((string) $row->sidangKeliling) === 'Y',
            'postponed' => strtoupper((string) $row->ditunda) === 'Y',
            // Nama pihak hanya ditampilkan bila perkara dipublikasikan di SIPP.
            'parties' => strtoupper((string) $row->dipublikasikan) === 'Y'
                ? $this->text($row->pihakKedua, 160)
                : 'Tidak dipublikasikan',
        ])->values()->all();
    }

    /** @return array{0: string|null, 1: string|null} tanggal berjadwal terdekat sebelum dan sesudah `$date` */
    private function nearestDates(CarbonImmutable $date): array
    {
        $table = DB::connection('sipp')->table('jadwalsidangweb');

        $previous = (clone $table)
            ->where('tglSidang', '<', $date->toDateString())
            ->where('tglSidang', '>=', self::earliest()->toDateString())
            ->max('tglSidang');
        $next = (clone $table)
            ->where('tglSidang', '>', $date->toDateString())
            ->where('tglSidang', '<=', self::latest()->toDateString())
            ->min('tglSidang');

        return [$this->isoDate($previous), $this->isoDate($next)];
    }

    private function isoDate(mixed $value): ?string
    {
        return is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}/', $value) === 1 ? substr($value, 0, 10) : null;
    }

    private function classification(string $caseNumber): ?string
    {
        if (preg_match('#/(P(?:id|dt)[^/]*)/#i', $caseNumber, $m) !== 1) {
            return null;
        }

        foreach (self::CLASSIFICATIONS as $code => $label) {
            if (Str::startsWith(strtolower($m[1]), strtolower($code))) {
                return $label;
            }
        }

        return null;
    }

    private function text(mixed $value, int $limit = 300): ?string
    {
        $text = html_entity_decode(strip_tags(str_ireplace(['<br>', '<br/>', '<br />'], ' ', (string) $value)), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim((string) preg_replace('/\s+/u', ' ', $text));

        return $text === '' ? null : Str::limit($text, $limit);
    }
}
