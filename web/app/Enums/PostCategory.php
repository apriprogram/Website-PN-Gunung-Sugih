<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\HasOptions;

/** Kode kolom `tb_post.kategori`. 1–2 = berita/artikel, 4–11 = jenis pengumuman. */
enum PostCategory: int
{
    use HasOptions;

    case Artikel = 1;
    case Berita = 2;
    case DendaTilang = 4;
    case LelangBarangJasa = 5;
    case PanggilanTidakDiketahuiAlamat = 6;
    case PenerimaanPegawai = 7;
    case PengumumanLainnya = 8;
    case PanggilanSidangUmum = 9;
    case SertaMerta = 10;
    case Keputusan = 11;

    public function label(): string
    {
        return match ($this) {
            self::Artikel => 'Artikel',
            self::Berita => 'Berita',
            self::DendaTilang => 'Denda Tilang',
            self::LelangBarangJasa => 'Lelang Barang dan Jasa',
            self::PanggilanTidakDiketahuiAlamat => 'Panggilan Pihak Tidak Diketahui Alamatnya',
            self::PenerimaanPegawai => 'Penerimaan Pegawai',
            self::PengumumanLainnya => 'Pengumuman Lainnya',
            self::PanggilanSidangUmum => 'Panggilan Sidang Umum',
            self::SertaMerta => 'Serta Merta',
            self::Keputusan => 'Keputusan',
        };
    }

    public function isNews(): bool
    {
        return in_array($this, self::newsCases(), true);
    }

    /** @return list<self> */
    public static function newsCases(): array
    {
        return [self::Berita, self::Artikel];
    }

    /** @return list<self> */
    public static function announcementCases(): array
    {
        return array_values(array_filter(self::cases(), static fn (self $case): bool => ! $case->isNews()));
    }

    /** @return list<int> */
    public static function newsValues(): array
    {
        return array_map(static fn (self $case): int => $case->value, self::newsCases());
    }

    /** @return list<array{value: int, label: string}> */
    public static function newsOptions(): array
    {
        return array_map(static fn (self $case): array => ['value' => $case->value, 'label' => $case->label()], self::newsCases());
    }

    /** @return list<array{value: int, label: string}> */
    public static function announcementOptions(): array
    {
        return array_map(static fn (self $case): array => ['value' => $case->value, 'label' => $case->label()], self::announcementCases());
    }
}
