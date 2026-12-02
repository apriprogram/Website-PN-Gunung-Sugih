# Panduan Proyek PN Gunung Sugih

Konteks utama untuk AI/coding assistant di repository website **Pengadilan Negeri Gunung Sugih Kelas IB**.
Baca dokumen ini lalu `web/docs/PANDUAN-PENGEMBANGAN.md` sebelum mengubah kode.

## Gambaran sistem

Website publik dan panel admin kini **satu aplikasi** di `web/`. Aplikasi lama (public_html PHP prosedural,
SuperCMS CI3, CMS CI4, situs Laravel 9) sudah dipensiunkan; kodenya diarsip di `_arsip/kode/`.

| Lokasi | Peran | Akses lokal |
|---|---|---|
| `web/` | Aplikasi utama: Laravel 12 (PHP 8.2+) + Inertia 2 + React 19 + TypeScript + Tailwind 4. Website publik (`/`) dan **satu-satunya** panel admin (`/admin`). | `http://localhost:8000` |
| `media.pn-gunungsugih.go.id/` | Server file foto & dokumen (`uploads/{terkini,publikasi,dokumen,pegawai,slideshow,galeri,users}`). Kolom database hanya menyimpan nama file. | `http://localhost:8082` |
| `sipp.pn-gunungsugih.go.id/` | SIPP (aplikasi standar Mahkamah Agung). **Salinan dev lokal**, jangan dideploy apa adanya; versi produksi asli ada di `_arsip/backups/public_html-hosting-backup-2026-03.zip`. Butuh PHP 5.6/7.x. | – |
| `hotspot.pn-gunungsugih.go.id/` | Portal WiFi/IKM lama (masih memuat aset pengadilan lain; perlu ditinjau). Di produksi diakses lewat `/hotspot/`. | – |
| `database/` | Dump `pngs_webpn.sql` (utama), `pngs_sipp.sql` (SIPP), `pngs_pngs.sql` (Joomla lama). Jangan diformat ulang. | MySQL/MariaDB `localhost:3306` |
| `_arsip/` | Backup kode lama (ZIP), backup hosting/ZIP lama, aset brand & desain asli, data pengadilan lain. **Bukan web root, jangan dideploy.** | – |

## Arsitektur & data

- Database utama `pngs_webpn` (tabel legacy, **tanpa migrasi, skema tidak diubah**). Model Eloquent di `web/app/Models`
  memetakan tabel lama (mis. Post = `tb_post`, Page = `tb_pages`, Employee = `pegawai`, Album = `group`).
- Kode/kategori legacy ada di `web/app/Enums` (mis. `tb_post.kategori`: 1 Artikel, 2 Berita, 4–11 jenis pengumuman).
- Charset tabel legacy terbatas (latin1 / utf8mb3). Gunakan `App\Support\LegacyText` (pencarian/HTML) dan rule
  `App\Rules\LegacyCharset` (validasi) agar emoji/huruf non-Latin tidak memicu error 500.
- Jadwal sidang dibaca read-only dari database SIPP (`DB::connection('sipp')`, tabel `jadwalsidangweb`, `dataumumweb`).
- Login admin memakai `tb_users`; hash SHA-1 lama otomatis diganti bcrypt saat login. Middleware `EnsureUserIsActive`
  memutus sesi akun nonaktif / yang password-nya diganti.
- Upload lewat `App\Services\MediaStorage` (ekstensi dari isi file + allowlist per folder). Foto/dokumen lama tidak dihapus.
- Cache website dikosongkan otomatis saat konten disimpan (`App\Support\SiteCache`).
- URL website lama tetap didukung (redirect 301) — lihat `web/routes/public.php`.

## Menjalankan lokal

Prasyarat: PHP XAMPP 8.2 (`C:\xampp\php\php.exe`), Composer, Node 24, MySQL XAMPP (root tanpa password).

```bash
# server media
php -S localhost:8082 -t media.pn-gunungsugih.go.id
# aplikasi
cd web && php artisan serve --port=8000
cd web && npm run dev        # atau npm run build
```

Konfigurasi lokal di `web/.env` (tidak di-commit; contoh di `web/.env.example`): `DB_DATABASE=pngs_webpn`,
`MEDIA_ROOT=../media.pn-gunungsugih.go.id/uploads`, `MEDIA_URL=http://localhost:8082/uploads`, `SIPP_DB_DATABASE=pngs_sipp`.
Konfigurasi preview server ada di `.claude/launch.json` (`web-app`, `web-vite`, `media`).

Impor database bila belum ada:

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS pngs_webpn CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
mysql -u root pngs_webpn < database/pngs_webpn.sql
```

## Testing & build

Dari `web/`:

```bash
php artisan test            # memakai DB pngs_webpn_test (struktur saja, data di-rollback)
npx tsc --noEmit
npm run build
```

`pngs_webpn_test` dibuat dari `mysqldump --no-data pngs_webpn` dengan tabel MyISAM dikonversi ke InnoDB (khusus DB test).
Jangan menjalankan migration atau perubahan skema pada `pngs_webpn`.

Deploy ke hosting cPanel: panduan `web/docs/DEPLOY.md`. Paket unggah dibuat dengan `bash scripts/build-deploy-zip.sh`
(dari `web/`, hasil di `web/deploy/`, tanpa `.env`). Konfigurasi produksi: `TRUSTED_PROXIES=cloudflare`
(`config/trustedproxy.php`), `URL::forceScheme('https')` saat production + `APP_URL` https.

## Aturan coding

- Ikuti `web/docs/PANDUAN-PENGEMBANGAN.md`: pola CRUD (FormRequest → service → Resource), modul contoh `Admin/Media/VideoController`.
- PHP 8.2-compatible, PSR-12, `declare(strict_types=1)`, type declaration; konvensi Laravel (model tanpa suffix `Model`).
- Query lewat Eloquent/Query Builder, tanpa SQL hasil konkatenasi input. Eager loading (lazy loading dicegah di dev).
- Frontend: komponen dari `web/resources/js/components/ui`, token warna di `web/resources/css/app.css`
  (brand dari hero: ink #120100, merah #9a2109, emas), shadow minimal, mobile-first, Bahasa Indonesia.
- "Lihat data" di admin = modal (bukan halaman edit); hapus selalu lewat dialog konfirmasi.
- Branding hanya **Pengadilan Negeri Gunung Sugih**. Jangan menambahkan aset/teks pengadilan lain.

## Yang boleh & tidak boleh dilakukan AI

Boleh: membaca kode/skema/log, perubahan terfokus di `web/`, menambah test, menjalankan lint/test lokal.

Wajib minta persetujuan: menginstal dependency, akses jaringan, migration/perubahan skema, menghapus/memindahkan file,
operasi Git, deploy, mengubah autentikasi/konfigurasi produksi.

Dilarang: membocorkan rahasia/data pribadi; mengedit `vendor/`, `node_modules/`, upload media, dump SQL, isi `_arsip/`;
mengarang skema/endpoint/kredensial; menyatakan test lulus sebelum menjalankannya.

## Catatan operasional

- Sebagian file media yang dirujuk database memang tidak ada di salinan lokal (±414 file + ±975 gambar konten lama).
  Daftar & cara menariknya dari server produksi: `web/docs/rencana-rapikan-direktori.md` bagian 6.
- Beberapa konten database (FAQ, beberapa halaman/zona integritas) masih menyebut/menautkan pengadilan lain — perlu
  ditinjau lewat panel admin; jangan dihapus otomatis.
- `.claude/settings.json` berisi API key — rotasi dan jangan pernah ikut diarsip/dibagikan.
- Bila dokumen ini berbeda dengan source code, source code dan hasil pemeriksaan runtime yang benar. Perbarui dokumen ini
  saat struktur atau cara menjalankan aplikasi berubah.
