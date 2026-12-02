# Website Pengadilan Negeri Gunung Sugih Kelas IB

Repository website resmi dan panel admin PN Gunung Sugih.

## Peta folder

| Folder | Isi |
|---|---|
| `web/` | Aplikasi utama (Laravel 12 + React): website publik `/` dan panel admin `/admin`. Panduan: `web/docs/PANDUAN-PENGEMBANGAN.md`. |
| `media.pn-gunungsugih.go.id/` | Server foto & dokumen (`uploads/`). |
| `sipp.pn-gunungsugih.go.id/` | SIPP — **salinan dev lokal** (versi produksi asli ada di arsip, lihat di bawah). |
| `hotspot.pn-gunungsugih.go.id/` | Portal WiFi/IKM lama (perlu ditinjau sebelum dipakai lagi). |
| `database/` | Dump SQL (`pngs_webpn`, `pngs_sipp`, `pngs_pngs`). |
| `_arsip/` | Arsip — **bukan untuk deploy**. Simpan salinannya di penyimpanan eksternal dengan akses terbatas. |

## Isi `_arsip/`

- `kode/` — ZIP kode aplikasi lama: public_html, SuperCMS CI3, CMS CI4, situs Laravel 9 (memuat konfigurasi & `.env` lama).
- `backups/` — backup hosting & ZIP lama (termasuk `public_html-hosting-backup-2026-03.zip` = SIPP asli produksi).
- `brand/`, `desain-pn-gunungsugih/` — logo master & file desain asli.
- `media/` — `laravel9-thumbnails.zip` (salinan crop foto yang mungkin tidak ada di tempat lain), daftar media 404.
- `database/`, `supercms-ci3/` — data milik pengadilan lain yang terbawa template lama (PN Sukadana, PN Denpasar);
  bukan data PN Gunung Sugih, jangan dipublikasikan.

## Menjalankan

Lihat `CLAUDE.md` bagian "Menjalankan lokal".
