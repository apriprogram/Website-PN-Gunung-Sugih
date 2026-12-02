<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Visitor;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Statistik kunjungan berbasis tabel legacy `visitors` (satu baris per IP per hari).
 *
 * Tabel ini MyISAM, berisi ratusan ribu baris, dan TIDAK punya indeks selain primary key.
 * Agar cepat tanpa mengubah skema:
 * - pencatatan hanya sekali per IP per hari (dedup lewat cache, tidak bergantung cookie/sesi);
 * - semua query "hari ini / 7 hari" dibatasi rentang `id` (primary key). ID awal suatu tanggal dicari
 *   dengan binary search pada primary key karena baris disisipkan berurutan menurut tanggal;
 * - agregat di-cache.
 */
final class VisitorTracker
{
    private const ONLINE_WINDOW_MINUTES = 5;

    private const BOT_PATTERN = '/bot|crawl|spider|slurp|facebookexternalhit|preview|monitor|curl|wget|python|headless/i';

    public function shouldTrack(Request $request): bool
    {
        return $request->isMethod('GET')
            && ! $request->header('X-Inertia-Partial-Data')
            && preg_match(self::BOT_PATTERN, (string) $request->userAgent()) !== 1;
    }

    /** Interval penyegaran status "online" per pengunjung (detik). */
    private const ONLINE_REFRESH_SECONDS = 150;

    public function track(Request $request): void
    {
        $today = Carbon::today();
        $date = $today->toDateString();
        // Kolom legacy `visitors.ip` hanya varchar(20); alamat IPv6 dipotong agar muat (strict mode).
        $ip = substr((string) $request->ip(), 0, 20);
        $seenKey = 'visitor:seen:'.$date.':'.sha1($ip);
        $onlineKey = 'visitor:online:'.sha1($ip);
        $now = Carbon::now();

        if (Cache::has($seenKey)) {
            // Sudah tercatat hari ini: cukup segarkan waktu terakhir terlihat (dibatasi per 150 detik).
            if (Cache::add($onlineKey, true, self::ONLINE_REFRESH_SECONDS)) {
                Visitor::query()
                    ->where('id', '>=', $this->firstIdOn($today))
                    ->where('tanggal', $date)
                    ->where('ip', $ip)
                    ->update(['online' => $now->format('H:i:s'), 'updated_at' => $now]);
            }

            return;
        }

        $updated = Visitor::query()
            ->where('id', '>=', $this->firstIdOn($today))
            ->where('tanggal', $date)
            ->where('ip', $ip)
            ->update(['hits' => DB::raw('hits + 1'), 'online' => $now->format('H:i:s'), 'updated_at' => $now]);

        if ($updated === 0) {
            Visitor::query()->create(['ip' => $ip, 'tanggal' => $date, 'hits' => 1, 'online' => $now->format('H:i:s')]);
        }

        // Tandai "sudah tercatat" hanya setelah penulisan berhasil.
        Cache::put($seenKey, true, $today->copy()->endOfDay());
        Cache::put($onlineKey, true, self::ONLINE_REFRESH_SECONDS);
        Cache::forget('visitor-stats:today');
        Cache::forget('visitor-stats:online');
    }

    /**
     * @return array{total: int, today: int, online: int, history: list<array{date: string, label: string, count: int}>}
     */
    public function stats(): array
    {
        $today = Carbon::today();
        $date = $today->toDateString();

        $total = (int) Cache::remember('visitor-stats:total', now()->addHour(), static fn (): int => (int) Visitor::query()->sum('hits'));

        $todayCount = (int) Cache::remember('visitor-stats:today', now()->addMinutes(2), fn (): int => Visitor::query()
            ->where('id', '>=', $this->firstIdOn($today))
            ->where('tanggal', $date)
            ->count());

        $online = (int) Cache::remember('visitor-stats:online', now()->addMinute(), fn (): int => Visitor::query()
            ->where('id', '>=', $this->firstIdOn($today))
            ->where('updated_at', '>=', Carbon::now()->subMinutes(self::ONLINE_WINDOW_MINUTES))
            ->count());

        $start = $today->copy()->subDays(6);

        /** @var array<string, int> $daily */
        $daily = Cache::remember('visitor-stats:history:'.$date, now()->addMinutes(10), fn (): array => Visitor::query()
            ->selectRaw('tanggal, COUNT(*) as total')
            ->where('id', '>=', $this->firstIdOn($start))
            ->where('tanggal', '>=', $start->toDateString())
            ->groupBy('tanggal')
            ->pluck('total', 'tanggal')
            ->map(static fn ($value): int => (int) $value)
            ->all());

        $history = [];
        for ($offset = 6; $offset >= 0; $offset--) {
            $day = $today->copy()->subDays($offset);
            $history[] = [
                'date' => $day->toDateString(),
                'label' => $day->format('d/m'),
                'count' => $daily[$day->toDateString()] ?? ($offset === 0 ? $todayCount : 0),
            ];
        }

        return ['total' => $total, 'today' => $todayCount, 'online' => $online, 'history' => $history];
    }

    /**
     * ID terkecil dengan `tanggal >= $date` (binary search pada primary key, ±20 lookup).
     * Bila belum ada baris pada tanggal itu, hasilnya MAX(id)+1 sehingga baris baru tetap tercakup.
     */
    public function firstIdOn(Carbon $date): int
    {
        $target = $date->toDateString();
        $ttl = $date->isToday() ? now()->addMinutes(10) : now()->addDay();

        return (int) Cache::remember('visitor:first-id:'.$target, $ttl, static function () use ($target): int {
            $low = (int) Visitor::query()->min('id');
            $high = (int) Visitor::query()->max('id');
            $answer = $high + 1;

            while ($low <= $high) {
                $mid = intdiv($low + $high, 2);
                /** @var Visitor|null $row */
                $row = Visitor::query()->where('id', '>=', $mid)->orderBy('id')->first(['id', 'tanggal']);
                if ($row === null) {
                    $high = $mid - 1;

                    continue;
                }
                if ((string) $row->tanggal >= $target) {
                    $answer = min($answer, (int) $row->id);
                    $high = $mid - 1;
                } else {
                    $low = (int) $row->id + 1;
                }
            }

            return $answer;
        });
    }
}
