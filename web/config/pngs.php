<?php

/*
 * Identitas dan konten statis website Pengadilan Negeri Gunung Sugih.
 * Konten dinamis (berita, halaman, pegawai, dst.) berada di database `pngs_webpn`.
 */

return [
    'name' => 'Pengadilan Negeri Gunung Sugih Kelas IB',
    'short_name' => 'PN Gunung Sugih',
    'institution' => 'Mahkamah Agung Republik Indonesia',
    'region' => 'Kabupaten Lampung Tengah',

    'logo' => '/brand/logo-pn-gunung-sugih.webp',
    'logo_small' => '/brand/logo-pn-gunung-sugih-sm.webp',

    'media_url' => rtrim((string) env('MEDIA_URL', 'http://localhost:8082/uploads'), '/'),

    // Media manager (media.pn-gunungsugih.go.id), dibuka dari tombol "Media Drive" di sidebar admin.
    // Secret yang sama harus ada di file media-drive.config.php di luar folder media.
    'media_drive' => [
        'url' => env('MEDIA_DRIVE_URL', 'http://localhost:8082'),
        'secret' => env('MEDIA_DRIVE_SECRET', ''),
    ],

    // Domain lama yang tautannya di konten/menu diubah menjadi tautan internal.
    'site_hosts' => ['pn-gunungsugih.go.id', 'www.pn-gunungsugih.go.id'],
    'media_hosts' => ['media.pn-gunungsugih.go.id'],

    // Alamat dan email diambil dari konten resmi (halaman "Dasar Hukum atau Regulasi Pengaduan").
    // Nomor layanan lain dikelola lewat modul "Layanan Kontak" (tabel call_service).
    'contact' => [
        'address' => 'Jl. Negara No. 100, Kec. Gunung Sugih, Kab. Lampung Tengah, Lampung',
        'email' => 'ptsp.gunungsugih@gmail.com',
        'whatsapp' => '6281379122344',
        'whatsapp_url' => 'https://api.whatsapp.com/send/?phone=6281379122344&text=PTSP+PN+GUNUNG+SUGIH+SIAP+MEMBANTU+ANDA+&type=phone_number&app_absent=0',
        'maps_url' => 'https://maps.google.com/?q=Pengadilan+Negeri+Gunung+Sugih',
        // Peta tersemat di section Hubungi Kami (embed Google Maps tanpa API key).
        'maps_embed_url' => 'https://www.google.com/maps?q=Pengadilan+Negeri+Gunung+Sugih,+Lampung+Tengah&hl=id&z=16&output=embed',
    ],

    'work_hours' => [
        ['day' => 'Senin - Kamis', 'time' => '08.00 - 16.30'],
        ['day' => 'Jumat', 'time' => '07.00 - 16.00'],
    ],

    'sipp' => [
        'base_url' => 'https://sipp.pn-gunungsugih.go.id',
        'case_list' => 'http://www.sipp.pn-gunungsugih.go.id/list_perkara',
        'hearing_schedule' => 'https://sipp.pn-gunungsugih.go.id/list_jadwal_sidang',
    ],

    // Tautan aplikasi Mahkamah Agung (urutan sesuai Juknis Pembaruan Website 2026).
    'quick_links' => [
        ['label' => 'e-Court', 'url' => 'https://ecourt.mahkamahagung.go.id/', 'icon' => 'fa-solid fa-scale-balanced'],
        ['label' => 'e-Berpadu', 'url' => 'https://eberpadu.mahkamahagung.go.id/', 'icon' => 'fa-solid fa-gavel'],
        ['label' => 'e-Raterang', 'url' => 'https://eraterang.badilum.mahkamahagung.go.id/', 'icon' => 'fa-solid fa-file-signature'],
        ['label' => 'SIPP', 'url' => 'http://www.sipp.pn-gunungsugih.go.id/list_perkara', 'icon' => 'fa-solid fa-folder-open'],
        ['label' => 'Direktori Putusan', 'url' => 'https://putusan3.mahkamahagung.go.id/pengadilan/profil/pengadilan/pn-gunung-sugih.html', 'icon' => 'fa-solid fa-book'],
        ['label' => 'SISUPER', 'url' => 'http://esurvey.badilum.mahkamahagung.go.id/index.php/pengadilan/663030', 'icon' => 'fa-solid fa-square-poll-vertical'],
        ['label' => 'JDIH', 'url' => 'https://jdih.pn-gunungsugih.go.id/', 'icon' => 'fa-solid fa-landmark'],
        ['label' => 'LPSE', 'url' => 'https://lpse.mahkamahagung.go.id/eproc4', 'icon' => 'fa-solid fa-cart-shopping'],
        ['label' => 'SIWAS', 'url' => 'https://siwas.mahkamahagung.go.id/', 'icon' => 'fa-solid fa-shield'],
        ['label' => 'Inovasi Satker', 'url' => '#inovasi-satker', 'icon' => 'fa-solid fa-lightbulb'],
    ],

    'innovations' => [
        ['label' => 'SIMABARA', 'description' => 'Sistem informasi manajemen barang bukti', 'url' => 'https://apriprogram.github.io/SIMABARA/index.html'],
        ['label' => 'ABADI', 'description' => 'Aplikasi layanan berbasis digital', 'url' => 'https://apriprogram.github.io/ABADI/ABADI.html'],
        ['label' => 'GUNSU', 'description' => 'Asisten virtual PTSP lewat WhatsApp', 'url' => 'https://api.whatsapp.com/send/?phone=6281379122344&text=PTSP+PN+GUNUNG+SUGIH+SIAP+MEMBANTU+ANDA+&type=phone_number&app_absent=0'],
    ],

    'related_links' => [
        ['label' => 'Mahkamah Agung', 'url' => 'https://www.mahkamahagung.go.id/id', 'logo' => '/assets/images/tautan/logo-mahkamah-agung.webp'],
        ['label' => 'Ditjen Badilum', 'url' => 'https://badilum.mahkamahagung.go.id/', 'logo' => '/assets/images/tautan/logo-mahkamah-agung.webp'],
        ['label' => 'PT Tanjung Karang', 'url' => 'https://pt-tanjungkarang.go.id/', 'logo' => '/assets/images/tautan/logo-pt-tanjung-karang.webp'],
    ],
];
