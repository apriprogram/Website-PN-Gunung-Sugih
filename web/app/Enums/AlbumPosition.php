<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\HasOptions;

/** Kolom `group.position`: tempat album ditampilkan di website. */
enum AlbumPosition: string
{
    use HasOptions;

    case None = '0';
    case Home = 'home_1';
    case Sidebar = 'sidebar';
    case Popup = 'popup';
    case Survey = 'survey';
    case MaklumatService = 'maklumat_pelayanan';
    case MaklumatPublicInfo = 'maklumat_informasi_publik';
    case HeroBackground = 'hero_background';

    public function label(): string
    {
        return match ($this) {
            self::None => 'Galeri biasa',
            self::Home => 'Beranda',
            self::Sidebar => 'Sidebar',
            self::Popup => 'Popup beranda',
            self::Survey => 'Survei',
            self::MaklumatService => 'Maklumat Pelayanan',
            self::MaklumatPublicInfo => 'Maklumat Layanan Informasi Publik',
            self::HeroBackground => 'Background hero beranda',
        };
    }
}
