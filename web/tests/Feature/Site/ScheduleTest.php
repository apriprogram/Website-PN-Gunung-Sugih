<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use Carbon\CarbonImmutable;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Jadwal sidang SIPP. Koneksi `sipp` diganti SQLite in-memory berisi tabel tiruan,
 * sehingga test tidak bergantung pada database SIPP asli.
 */
class ScheduleTest extends TestCase
{
    private const DATE = '2026-07-15';

    protected function setUp(): void
    {
        parent::setUp();

        config(['database.connections.sipp' => ['driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '']]);
        DB::purge('sipp');

        $schema = Schema::connection('sipp');
        $schema->create('jadwalsidangweb', static function (Blueprint $table): void {
            $table->bigInteger('ID');
            $table->bigInteger('IDPerkara');
            $table->date('tglSidang')->nullable();
            $table->time('jamSidang')->nullable();
            $table->text('agenda')->nullable();
            $table->string('ruangan')->nullable();
            $table->char('sidangKeliling', 1)->nullable();
            $table->char('ditunda', 1)->nullable();
        });
        $schema->create('dataumumweb', static function (Blueprint $table): void {
            $table->bigInteger('IDPerkara')->primary();
            $table->string('noPerkara')->nullable();
            $table->string('jenisPerkara')->nullable();
            $table->char('dipublikasikan', 1)->nullable();
            $table->text('pihakKedua')->nullable();
        });

        DB::connection('sipp')->table('dataumumweb')->insert([
            ['IDPerkara' => 10, 'noPerkara' => '33/Pdt.G/2026/PN Gns', 'jenisPerkara' => 'Perbuatan Melawan Hukum', 'dipublikasikan' => 'Y', 'pihakKedua' => 'PT. Bank Contoh<br />Tbk'],
            ['IDPerkara' => 11, 'noPerkara' => '120/Pid.Sus/2026/PN Gns', 'jenisPerkara' => 'Narkotika', 'dipublikasikan' => 'T', 'pihakKedua' => 'Nama Rahasia'],
        ]);
        DB::connection('sipp')->table('jadwalsidangweb')->insert([
            ['ID' => 1, 'IDPerkara' => 11, 'tglSidang' => self::DATE, 'jamSidang' => '13:00:00', 'agenda' => 'Pembacaan tuntutan', 'ruangan' => 'Ruang Kartika', 'sidangKeliling' => 'T', 'ditunda' => 'T'],
            ['ID' => 2, 'IDPerkara' => 10, 'tglSidang' => self::DATE, 'jamSidang' => '09:30:00', 'agenda' => 'Mediasi', 'ruangan' => 'Ruang Cakra', 'sidangKeliling' => 'Y', 'ditunda' => 'T'],
            ['ID' => 3, 'IDPerkara' => 10, 'tglSidang' => '2026-07-16', 'jamSidang' => '09:00:00', 'agenda' => 'Lain hari', 'ruangan' => 'Ruang Cakra', 'sidangKeliling' => 'T', 'ditunda' => 'T'],
        ]);
    }

    protected function tearDown(): void
    {
        DB::purge('sipp');

        parent::tearDown();
    }

    public function test_json_returns_schedule_for_selected_date(): void
    {
        $this->getJson('/jadwal-sidang/data?tanggal='.self::DATE)
            ->assertOk()
            ->assertJsonPath('date', self::DATE)
            ->assertJsonPath('available', true)
            ->assertJsonCount(2, 'items')
            // Urut jam sidang.
            ->assertJsonPath('items.0.caseNumber', '33/Pdt.G/2026/PN Gns')
            ->assertJsonPath('items.0.time', '09:30')
            ->assertJsonPath('items.0.classification', 'Perdata Gugatan')
            ->assertJsonPath('items.0.caseType', 'Perbuatan Melawan Hukum')
            ->assertJsonPath('items.0.mobile', true)
            ->assertJsonPath('items.0.parties', 'PT. Bank Contoh Tbk')
            ->assertJsonPath('items.1.classification', 'Pidana Khusus')
            // Pihak perkara yang tidak dipublikasikan di SIPP tidak ditampilkan.
            ->assertJsonPath('items.1.parties', 'Tidak dipublikasikan');
    }

    public function test_empty_date_offers_nearest_dates_with_hearings(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-08-01'));
        // Tanggal rusak/di luar rentang yang dapat dipilih (lebih dari 2 tahun lalu) tidak ditawarkan.
        DB::connection('sipp')->table('jadwalsidangweb')->insert([
            ['ID' => 4, 'IDPerkara' => 10, 'tglSidang' => '0215-02-17', 'agenda' => 'Data rusak'],
            ['ID' => 5, 'IDPerkara' => 10, 'tglSidang' => '2023-01-05', 'agenda' => 'Arsip lama'],
        ]);

        $this->getJson('/jadwal-sidang/data?tanggal=2026-07-10')
            ->assertOk()
            ->assertJsonCount(0, 'items')
            ->assertJsonPath('previousDate', null)
            ->assertJsonPath('nextDate', self::DATE);

        $this->getJson('/jadwal-sidang/data?tanggal=2026-07-20')
            ->assertJsonCount(0, 'items')
            ->assertJsonPath('previousDate', '2026-07-16')
            ->assertJsonPath('nextDate', null);

        // Tanggal yang memiliki jadwal tidak membutuhkan tanggal terdekat.
        $this->getJson('/jadwal-sidang/data?tanggal='.self::DATE)
            ->assertJsonCount(2, 'items')
            ->assertJsonPath('previousDate', null)
            ->assertJsonPath('nextDate', null);
    }

    public function test_invalid_date_falls_back_to_today(): void
    {
        $this->getJson('/jadwal-sidang/data?tanggal=bukan-tanggal')
            ->assertOk()
            ->assertJsonPath('date', CarbonImmutable::today()->toDateString())
            ->assertJsonCount(0, 'items');

        // Tanggal rusak dari data SIPP lama (mis. 0215-02-17) atau terlalu jauh juga diabaikan.
        $this->getJson('/jadwal-sidang/data?tanggal=0215-02-17')->assertJsonPath('date', CarbonImmutable::today()->toDateString());
        $this->getJson('/jadwal-sidang/data?tanggal=2026-02-30')->assertJsonPath('date', CarbonImmutable::today()->toDateString());
    }

    public function test_schedule_page_renders(): void
    {
        $this->get('/jadwal-sidang?tanggal='.self::DATE)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('site/schedule/index')->has('schedule.items', 2)->where('schedule.available', true));
    }

    public function test_unreachable_sipp_returns_fallback_instead_of_error(): void
    {
        config(['database.connections.sipp' => ['driver' => 'sqlite', 'database' => storage_path('framework/testing/tidak-ada-sipp.sqlite'), 'prefix' => '']]);
        DB::purge('sipp');

        $this->getJson('/jadwal-sidang/data?tanggal='.self::DATE)
            ->assertOk()
            ->assertJsonPath('available', false)
            ->assertJsonCount(0, 'items')
            ->assertJsonPath('sippUrl', config('pngs.sipp.hearing_schedule'));
    }

    public function test_home_loads_schedule_as_deferred_prop(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/home')
                ->missing('schedule')
                ->loadDeferredProps('schedule', fn (Assert $reload) => $reload->where('schedule.date', CarbonImmutable::today()->toDateString())->has('schedule.items')));
    }
}
