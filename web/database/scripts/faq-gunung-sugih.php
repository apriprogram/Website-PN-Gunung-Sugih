<?php

/**
 * Mengganti isi FAQ bawaan (masih menyebut PN Tabanan) dengan data PN Gunung Sugih.
 * Hanya UPDATE kolom pertanyaan/jawaban pada tabel `faq` (tanpa ubah skema).
 * Jalankan: php artisan tinker database/scripts/faq-gunung-sugih.php
 */

use Illuminate\Support\Facades\DB;

$rows = [
    1 => [
        'pertanyaan' => 'Apa saja syarat mengajukan Gugatan Perceraian?',
        'jawaban' => '<p>Syarat untuk mengajukan Gugatan Perceraian di Pengadilan Negeri Gunung Sugih dapat ditanyakan langsung ke Pelayanan Terpadu Satu Pintu (PTSP) Pengadilan Negeri Gunung Sugih, atau melalui WhatsApp PTSP di nomor 0813-7912-2344.</p>',
    ],
    4 => [
        'pertanyaan' => 'Di manakah saya bisa memperoleh Jadwal Sidang PN Gunung Sugih?',
        'jawaban' => '<p>Jadwal sidang Pengadilan Negeri Gunung Sugih bisa dilihat melalui:</p>'
            .'<p>1. <a href="/jadwal-sidang">Halaman Jadwal Sidang</a> di website ini, atau <a href="http://www.sipp.pn-gunungsugih.go.id/list_jadwal_sidang" target="_blank" rel="noopener">SIPP PN Gunung Sugih</a>. Silakan pilih tanggal sidang yang diinginkan, atau cari nomor perkara menggunakan fitur pencarian yang tersedia.</p>'
            .'<p>2. Menghubungi PTSP Pengadilan Negeri Gunung Sugih pada hari kerja melalui WhatsApp di nomor 0813-7912-2344, dengan menyebutkan nomor perkara secara jelas.</p>',
    ],
    5 => [
        'pertanyaan' => 'Jam Kerja Pengadilan Negeri Gunung Sugih',
        'jawaban' => '<p>Berikut adalah jam kerja pelayanan di Pengadilan Negeri Gunung Sugih Kelas IB:</p><ul><li>Senin - Kamis: 08.00 - 16.30 WIB</li><li>Jumat: 07.00 - 16.00 WIB</li></ul>',
    ],
    6 => [
        'pertanyaan' => 'Di manakah lokasi Pengadilan Negeri Gunung Sugih?',
        'jawaban' => '<p>Lokasi Pengadilan Negeri Gunung Sugih ada di:</p><p>Jl. Negara No. 100, Kec. Gunung Sugih, Kab. Lampung Tengah, Lampung.</p><p><a href="https://maps.google.com/?q=Pengadilan+Negeri+Gunung+Sugih" target="_blank" rel="noopener">Lihat di Google Maps</a></p>',
    ],
    7 => [
        'pertanyaan' => 'Adakah nomor telepon / media sosial Pengadilan Negeri Gunung Sugih yang bisa dihubungi?',
        'jawaban' => '<p>WhatsApp PTSP:</p><ul><li>0813-7912-2344</li></ul>'
            .'<p>Layanan Pengaduan:</p><ul><li>0858-0000-0000</li></ul>'
            .'<p>Email resmi PN Gunung Sugih:</p><ul><li>ptsp.gunungsugih@gmail.com</li></ul>'
            .'<p>Instagram: <a href="https://www.instagram.com/pngunungsugih/" target="_blank" rel="noopener">@pngunungsugih</a></p>'
            .'<p>YouTube: <a href="https://www.youtube.com/@pngunungsugih145" target="_blank" rel="noopener">@pngunungsugih145</a></p>',
    ],
    9 => [
        'pertanyaan' => 'Apakah ada contoh Formulir Pengajuan Permohonan atau Gugatan?',
        'jawaban' => '<p>Ada. Contoh formulir pengajuan Permohonan atau Gugatan dapat diperoleh di PTSP Pengadilan Negeri Gunung Sugih, atau ditanyakan melalui WhatsApp PTSP di nomor 0813-7912-2344.</p><p>Jangan lupa menyesuaikan isi dokumen dengan tujuan pengajuan Permohonan atau Gugatan Anda.</p>',
    ],
];

foreach ($rows as $id => $data) {
    DB::table('faq')->where('id', $id)->update($data + ['updated_at' => now()]);
}

echo 'FAQ diperbarui: '.count($rows).' baris'.PHP_EOL;

// Nomor layanan default (mengganti 082181361433).
DB::table('call_service')->where('phone', 'like', '%82181361433%')->update(['phone' => '085800000000']);
