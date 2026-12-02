# Rencana Final Pembersihan Repo PN Gunung Sugih

**Root repo:** `/e/WEBSITE/pn-gunungsugih.go.id`. Rencana ini disusun dengan pemeriksaan **read-only**. Belum ada satu perintah pun yang dijalankan. Semua perintah di bawah menunggu persetujuan pengguna.

## Ringkasan

- **Ruang yang dibebaskan:** sekitar 35 GB di disk. Data riilnya hanya sekitar 2,3 GB. Selisihnya besar karena drive E: memakai exFAT dengan cluster 1 MB.
  - pn-gunungsugih.go.id: ±19 GB
  - supercms CI3: ±12 GB
  - supercms-ci4: ±3,2 GB
  - public_html: ±1,3 GB
- **Ruang kosong saat ini:** 26 GB. Arsip baru diperkirakan hanya ±175–210 MB.
- **Tidak ada file rujukan DB yang hilang.** Audit DB: semua file yang dirujuk `pngs_webpn` dan ada di disk sudah berada di `media.pn-gunungsugih.go.id/uploads/`. Tidak ada satu pun yang hanya ada di folder lama (`foundOnlyInLegacyFolders = 0`). Media tetap utuh dan tidak dipindah.
- **Celah data di produksi (bukan risiko penghapusan lokal).** Sekitar 414 file rujukan DB dan sekitar 975 gambar di HTML konten **tidak ada di salinan lokal mana pun**, termasuk di semua ZIP dan RAR. Rinciannya di bagian 6. File-file ini wajib diunduh dari server produksi sebelum hosting lama dimatikan.
- **Koreksi verifier yang sudah diterapkan:**
  - hotspot tetap bisa diakses di URL `/hotspot/`.
  - Isi SIPP di disk diberi label "salinan dev lokal". Versi asli produksi hanya ada di `.well-known.zip`.
  - Thumbnail Laravel 9 dijadikan arsip media terpisah, bukan dimasukkan ke ZIP kode.
  - `uploads/dokumen` CI3 masuk `_arsip`, tidak dimasukkan ke media publik.
  - Penghapusan CI3 dan public_html menunggu web/ selesai menyamai fiturnya.
  - Logo master dan file desain PNGS disimpan sebagai file biasa.
  - `.well-known.zip` milik Laravel 9 ternyata berisi `.env`.
- **Ketidakpastian:** `supercms-ci4/` **tidak punya inventaris maupun review adversarial** di input. Datanya hanya dari pemeriksaan cepat saya:
  - Isi: app 220K, public 6,1M, tests 11K, writable 785K, vendor 20M (ada composer.lock). Di disk 3,2 GB.
  - `.env` hanya berisi `CI_ENVIRONMENT` dan `app.baseURL`.
  - Aplikasi ini **masih dijalankan hari ini**: ada `writable/logs/log-2026-10-20.log` pukul 10:17. Port 8084 tidak aktif saat dicek.

---

## 1. Struktur akhir

```
/e/WEBSITE/pn-gunungsugih.go.id/
├── .agents/skills/frontend-design/      (tetap)
├── .claude/
│   ├── launch.json                      (dirapikan: hanya web-app, web-vite, media)
│   ├── settings.json                    (key WAJIB dirotasi; jangan pernah masuk ZIP)
│   └── settings.local.json
├── _arsip/                              (BUKAN web root; akses terbatas / salin ke disk eksternal)
│   ├── kode/                            4 ZIP kode terenkripsi AES-256 (±140–170 MB)
│   │   ├── public_html-kode-20261020.zip
│   │   ├── supercms-ci3-kode-20261020.zip
│   │   ├── supercms-ci4-kode-20261020.zip
│   │   └── laravel9-kode-20261020.zip
│   ├── backups/
│   │   ├── public_html-hosting-backup-2026-03.zip   (eks public_html/.well-known.zip)
│   │   ├── public_html-assets-2024-06.zip
│   │   └── laravel9/  beta-gunungsugih_2026-06-17.zip, backupweb_16mei2026.zip, laravel9-site_2024-06.zip
│   ├── database/pn-sukadana-navicat-20240305.nb3
│   ├── media/   laravel9-thumbnails.zip, missing-media-8082.txt
│   ├── brand/   logo-pngns-master-3543px.png, logo-gns_public_html-root.png, public_html-images/
│   ├── desain-pn-gunungsugih/   logo/, raw/logo.psd, banner-pengadilan.png, awasiwas.jpg/.psd, faq.png, eksekusiriil.png, suratgugatan-pn.png
│   └── supercms-ci3/   uploads-dokumen/ (6 PDF), uploads-users/ (3 JPG)
├── database/            pngs_webpn.sql, pngs_pngs.sql, pngs_sipp.sql   (tetap di tempat)
├── media.pn-gunungsugih.go.id/          (UTUH, tidak disentuh)
├── sipp.pn-gunungsugih.go.id/           (SIPP CI 2.2.0 — salinan DEV LOKAL, bukan untuk deploy)
├── web/                                 (+ public/hotspot/, + public/assets/legacy/images/banner-pengadilan.png)
├── CLAUDE.md                            (ditulis ulang untuk web/)
├── README.md                            (baru: peta folder + catatan SIPP lokal-dev + lokasi _arsip)
├── catatan
└── skills-lock.json
```

Folder `docs/` di root tidak diperlukan karena web/ sudah punya `web/docs/`.

## 2. Dipindah (tetap utuh)

**File rujukan DB yang hanya ada di folder lama: tidak ada.** Audit membuktikan 0 file seperti itu. Karena itu tidak ada satu pun file media yang perlu dipindah.

| Dari | Ke | Ukuran | Alasan |
|---|---|---|---|
| `public_html/sipp/` (tanpa 4 file ekstra dan sampah, lihat §3/§4) | `sipp.pn-gunungsugih.go.id/` | ±8 MB setelah `error_log` 28M dibuang, sekitar 555 file | Aplikasi standar MA. Harus disajikan sebagai document root karena `base_url` memakai `HTTP_HOST`. **Ini salinan dev lokal yang sudah ditambal** (`Encrypt.php` jatuh ke base64, DB lokal). Versi asli produksi hanya ada di `.well-known.zip`. |
| `public_html/hotspot/` (tanpa `ratio2/` dan `error_log`) | `web/public/hotspot/` | ±33 MB (66 foto, termasuk `kantor.JPG` asli 7,1 MB) | Portal WiFi kantor. `index.php:75` redirect hardcode ke `www.pn-gunungsugih.go.id/hotspot/index2.php`, jadi URL `/hotspot/` harus tetap hidup. **Perlu koordinasi dengan tim web/.** Alternatifnya `hotspot.pn-gunungsugih.go.id/` di root ditambah Alias di vhost. |
| `public_html/images/` (headgns.jpg, logo-gns.png, kpngnsenerlia.png) | `_arsip/brand/public_html-images/` | 531 KB | Tidak dirujuk DB. `kpngnsenerlia.png` sudah ada salinannya di `uploads/dokumen`. Saran memindah ke `web/public/images` **ditolak**: 0 dari 1.033 path `images/...` di DB ada di folder ini, jadi memindahnya tidak memperbaiki konten apa pun. |
| `public_html/logo-gns.png` | `_arsip/brand/logo-gns_public_html-root.png` | 160 KB | Logo ini md5-nya berbeda dari `images/logo-gns.png`. Masuk daftar wajib-simpan di audit DB. |
| `public_html/assets/app/images/logo-pngns-warna.png` | `_arsip/brand/logo-pngns-master-3543px.png` | 5,8 MB | Master logo 3543×3543. Tiga salinannya identik (md5 `3b3fc78c…`). web/ hanya punya versi turunan 411×512. |
| `public_html/assets/global/images/{logo/, raw/logo.psd, banner-pengadilan.png, awasiwas.jpg, awasiwas.psd, faq.png, eksekusiriil.png, suratgugatan-pn.png}` | `_arsip/desain-pn-gunungsugih/` | ±14 MB (perkiraan verifier) | File desain asli PNGS. Salinan yang byte-identik di Laravel 9 ikut ke ZIP kode. **eksekusiriil.png perlu dicek visual** karena PSD-nya memuat layer "Sukadana". |
| `pn-gunungsugih.go.id/public/assets/global/images/banner-pengadilan.png` | `web/public/assets/legacy/images/banner-pengadilan.png` | belum diukur | Banner Zona Integritas PNGS dengan foto gedung asli. Diletakkan di sini supaya bisa dipakai web/. |
| `supercms.pn-gunungsugih.go.id/uploads/dokumen/` | `_arsip/supercms-ci3/uploads-dokumen/` | 1,5 MB, 6 PDF | **Bukan milik PNGS.** Isinya penetapan PN Denpasar yang memuat data tahanan, kontrak CV. Balemedia, dan hasil scan 2021. Jangan dimasukkan ke media publik. |
| `supercms.pn-gunungsugih.go.id/uploads/users/` | `_arsip/supercms-ci3/uploads-users/` | 2,2 MB, 3 JPG identik | Lambang PN dari unggahan uji tanggal 2026-06-22. Tidak dirujuk `tb_users`. |
| `pn-gunungsugih.go.id/storage/app/public/thumbnails/` | `_arsip/media/laravel9-thumbnails.zip` (mode store) | 35 MB, 1.266 file (1,3 GB di disk) | Bisa jadi satu-satunya salinan lokal (versi crop) dari foto galeri, slideshow, dan berita yang hilang. 79 file di antaranya lebih baru dari semua ZIP yang ada. |
| `public_html/.well-known.zip` | `_arsip/backups/public_html-hosting-backup-2026-03.zip` | 250 MB | Backup penuh public_html produksi (Mar 2026). Isinya: jdih, peradilan, kgb, AMPUH beserta dokumen dan fotonya, serta SIPP asli produksi. Juga **memuat kredensial**. |
| `public_html/assets.zip` | `_arsip/backups/public_html-assets-2024-06.zip` | 52 MB | Snapshot aset 2024-06. |
| `pn-gunungsugih.go.id/beta-gunungsugih.zip` | `_arsip/backups/laravel9/beta-gunungsugih_2026-06-17.zip` | 363 MB | Snapshot penuh Laravel 9. Ada 72 thumbnail yang hanya tersimpan di sini. Memuat `.env`. |
| `pn-gunungsugih.go.id/backupweb_16mei2026.zip` | `_arsip/backups/laravel9/backupweb_16mei2026.zip` | 115 MB | Isinya sudah ada di dalam beta zip, jadi redundan. Boleh dihapus nanti **hanya dengan izin**. Memuat `.env`. |
| `pn-gunungsugih.go.id/.well-known.zip` | `_arsip/backups/laravel9/laravel9-site_2024-06.zip` | 122 MB | Snapshot situs 2024. **Memuat `.env`** (identik dengan `.env` aktif) dan 299 file session. |
| `pn-gunungsugih.go.id/20240305230512.nb3` | `_arsip/database/pn-sukadana-navicat-20240305.nb3` | 5,8 MB | Backup Navicat DB milik **PN Sukadana**, bukan DB PNGS. Berisi data pribadi dan hash password pengadilan lain. Pengguna perlu memutuskan apakah dihapus. |

## 3. Dibackup ke ZIP lalu dihapus

ZIP dibuat dengan 7-Zip (`/c/Program Files/7-Zip/7z.exe`) dalam format `-tzip -mem=AES256`. Git Bash tidak punya `zip`. Setiap ZIP dibuat **setelah** isi yang perlu diselamatkan dipindah dan sampah dibuang, sehingga ZIP berisi persis sisa folder.

| ZIP | Isi | Ukuran isi | Perkiraan ZIP |
|---|---|---|---|
| `public_html-kode-20261020.zip` | `index.php` (54K), `.htaccess`, `robots.txt`<br>`assets/`: CSS/JS Limitless ±5,6M, sisa `app/images` ±3,9M, `app/data/visitor-stats.json` (baseline 437933), sisa template `global/images`, 4 PSD di `raw/`<br>`images_maintenance/` (11K)<br>`_ekstra/sipp/`: `dbtunnelingpnsgh1+.php`, 8× `.htaccess.bak-codex-*`, `robot.txt`, `config_LAMA.php`<br>`_ekstra/hotspot/ratio2/`: 1,4M, berisi password root hardcode dan 2 PNG | ±55–60 MB | ±45–55 MB |
| `supercms-ci3-kode-20261020.zip` | `application/` (558K, memuat rahasia), `system/` CI 3.1.9 (1,8M), `assets/` (53M; tidak ada lock file bower), `source/` (template ThemeForest, 46M), `index.php`, `.htaccess`, `README.md`, `license.txt`, `error_log` (17K), `_ekstra/claude-dev-server/ci3-router.php` | ±101 MB | ±35–50 MB |
| `supercms-ci4-kode-20261020.zip` | `app/`, `public/` (logo), `tests/`, kerangka `writable/`, `composer.json/.lock`, `env`, `.env` (tanpa rahasia), `spark`, `preload.php`, `builds`, `phpunit.dist.xml`, `README.md`, `LICENSE` | ±6,5 MB | ±6 MB |
| `laravel9-kode-20261020.zip` | `app/`, `resources/` (4 view terbaru yang tidak ada di ZIP lama), `bootstrap/`, `config/`, `database/`, `lang/`, `routes/`, `tests/`, `public/` (aset ±60M, byte-identik dengan public_html), kerangka `storage/`, `.env` (rahasia), `composer.*`, `package.json`, `artisan`, `vite.config.js`, `phpunit.xml`, `README.md` | ±65 MB (perkiraan) | ±50–60 MB |

**Total ZIP kode diperkirakan ±140–170 MB.** Ditambah arsip thumbnail ±35 MB. Angka ini perkiraan karena PNG, JPG, dan PSD hampir tidak bisa dikompres lagi.

**Yang dikecualikan dari ZIP:**

| Dikecualikan | Alasan |
|---|---|
| `pn-gunungsugih.go.id/vendor/` (46M, 7.388 file), `supercms-ci4/vendor/` (20M, 3.053 file) | Ada `composer.lock`, jadi bisa dibuat ulang dengan `composer install`. |
| `__MACOSX/` | Hanya stub AppleDouble 163 byte. |
| `node_modules/` | Tidak ditemukan di aplikasi lama. Exclude tetap dipasang sebagai pengaman. |
| `.DS_Store` | Metadata Finder macOS. |
| Session (`storage/framework/sessions`, `writable/session`, `sipp/application/cache/sess_*`) | Berisi token atau data session. Alasan privasi, dan bukan kode. |
| Log (`laravel.log` 748M, semua `error_log`, `writable/logs`, `debugbar`) | Runtime. Salinan lama `laravel.log` sudah ada di beta zip. |
| Thumbnail | Diarsip terpisah sebagai media. |
| ZIP, RAR, dan .nb3 yang sudah ada | Dipindah utuh ke `_arsip/backups`, supaya tidak jadi ZIP-dalam-ZIP (±900 MB). |
| `.claude/settings.json` | Berisi API key. Jangan pernah dimasukkan ke ZIP. |
| **Tidak dikecualikan** | `system/` CI3, `source/` CI3, dan `bower_components`. Ketiganya tidak punya lock file. |

## 4. Dihapus tanpa backup (sampah atau bisa dibuat ulang)

| Path | Ukuran | Justifikasi |
|---|---|---|
| `public_html/` `.DS_Store` ×7 (termasuk `sipp/resources/css/.DS_Store`) | 49K | Metadata macOS |
| `public_html/favicon.ico` | 0 B | File kosong |
| `public_html/error_log` | 279K | Warning igbinary dan trace Symfony. Tidak ada data pribadi. |
| `public_html/{email,logs,cgi-bin,.well-known}` | 0 | Direktori kosong. Dihapus dengan `rmdir`, yang otomatis gagal kalau ternyata ada isinya. |
| `public_html/hotspot/error_log`, `hotspot/ratio2/error_log` | 77K | Hanya fatal error mysql_connect. |
| `public_html/sipp/error_log` | 28M | Fatal error PHP 2025–2026. Tidak ada alamat IP. |
| `public_html/sipp/application/cache/sess_*` (10 file) | 139K | Session dari run lokal. Akan dibuat ulang otomatis. |
| `public_html/sipp/.ftpquota` | 12 B | Penghitung kuota cPanel |
| `supercms.pn-gunungsugih.go.id/` `.DS_Store` ×13, `cgi-bin/`, `.well-known/` | 110K / 0 | Junk OS dan direktori kosong |
| `pn-gunungsugih.go.id/__MACOSX/` | 1,5M (8,9 GB di disk) | AppleDouble, ditambah 2 `.htaccess` nyasar yang tidak relevan |
| `pn-gunungsugih.go.id/vendor/` | 46M (7,3 GB di disk) | Ada `composer.lock` |
| `pn-gunungsugih.go.id/storage/logs/laravel.log` | 748M | Log saja. Tidak ada password atau APP_KEY. |
| `pn-gunungsugih.go.id/storage/framework/{sessions,views}/*` | 422K | Session (token) dan Blade hasil kompilasi |
| `pn-gunungsugih.go.id/public/error_log`, `.DS_Store` ×6, `.well-known/`, `cgi-bin/` | ±20K | Junk |
| `supercms-ci4/vendor/` | 20M | Ada `composer.lock` |
| `supercms-ci4/writable/{session/ci_session*, debugbar/*.json, logs/log-*.log}` | ±785K | Runtime CI4 |
| Root: `php-8080…8084.{err,out}.log` (10 file) | 43K | Log server dev. Daftar media 404 diambil dulu dari log 8082 (langkah 10). |

**Bukan sampah, jangan disentuh:** `uploads/terkini/PMK_32_2013Revisi2013.rar` dan file `sdm` tanpa ekstensi. Keduanya konten asli.

## 5. Tetap di tempat

- **`media.pn-gunungsugih.go.id/` seluruhnya.** Isinya: `index.php`, `uploads/terkini` (1.389 file, 461M), `pegawai` (262, 184M), `dokumen` (28, 17M), `publikasi` (7, 687K). Path ini adalah `MEDIA_ROOT` default di web/.
- **`database/pngs_webpn.sql`** (60M). Jadi baseline reset karena DB lokal di-reimport hari ini, jadi **jangan dipindah ke `_arsip`**.
- **`database/pngs_sipp.sql`** (837M) dan **`pngs_pngs.sql`** (7,3M, DB Joomla lama). Keduanya satu-satunya salinan lokal.
- `web/`, `CLAUDE.md` (perlu ditulis ulang), `catatan`, `.agents/`, `skills-lock.json`, `.claude/settings*.json`, `.claude/launch.json` (perlu dirapikan).
- **Di luar repo, jangan disentuh:**
  - `/e/WEBSITE/pn-gunungsugih.go.id.rar` (1,9 GB, 13-10-2026). Jaring pengaman penuh, dan juga sudah memuat salinan seluruh uploads media.
  - `/e/WEBSITE/Website PNGNS 2026.rar` (877 MB).
  - Kedua RAR kemungkinan memuat rahasia.

## 6. Risiko dan temuan keamanan

### Lokasi rahasia (nilainya tidak ditampilkan)

**Aktif di root repo**
- `.claude/settings.json`: `ANTHROPIC_API_KEY` dan token "live" di `apiKeyHelper`, dengan `ANTHROPIC_BASE_URL` mengarah ke proxy pihak ketiga. **Rotasi wajib**, karena token ini sudah bocor ke transkrip sesi di `C:\Users\ASUS\.claude\projects\…`.
- `.claude/settings.local.json` memberi izin `Read(//c//**)`. Cakupan ini terlalu luas.

**public_html**
- `hotspot/ratio2/index.php`: password root MySQL (DB `sipp`).
- `sipp/application/config/{config.php, config_LAMA.php}`: encryption_key.
- `sipp/.../database.php`: DB lokal, root dengan password kosong.
- `index.php`: koneksi mysqli root yang di-hardcode.
- `.well-known.zip` (yang dipindah ke `_arsip`) berisi:
  - `sipp/.../database.php` produksi (password tidak kosong)
  - config `kgb/` dan `peradilan/`
  - `jdih/v1/configuration.php`
  - `hotspot.zip` bersarang dengan password ratio2

**supercms CI3**
- `application/libraries/MY_Email.php`: kredensial SMTP **milik PN Denpasar** (mailbox no-reply pn-denpasar.go.id). Beritahu PN Denpasar supaya mereka merotasinya.
- `config/production/config.php`: encryption_key, reCAPTCHA site key dan secret key, productkey.
- `config/{adiwijaya,nara}/`: encryption_key dan konfigurasi DB PN Tanjungkarang.
- Kode ini kemungkinan pernah di-push ke `gitlab.com/adiwijaya/supercms`, jadi rotasi reCAPTCHA juga disarankan.

**Laravel 9**
- `.env`: APP_KEY dan password DB `pngs_webpn` serta `pngs_sipp`. File `.env` yang sama ada di **ketiga** ZIP Laravel 9.
- `storage/framework/sessions`: 217 file.
- `laravel.log`: username DB dan path `/home2/pngs/...`.
- `.nb3`: hash password pengguna PN Sukadana.

**supercms-ci4**
- `app/Config/Database.php`: username diisi, password kosong (lokal). Encryption key kosong.

**Dump SQL**
- `pngs_sipp.sql`: `sys_users`, 128 akun SIPP dengan hash dan email.
- `pngs_pngs.sql`: `ys8tf_users`, 2 akun Joomla.
- `pngs_webpn.sql`: `tb_users` (SHA-1), `tb_member` (140 SHA-1 tanpa salt), `db_user`, `users`, serta IP di `ci_sessions`, `login_record`, dan `visitors` (591.611 baris).
- **Semua ZIP di `_arsip` dan semua dump harus berada di luar web root, terenkripsi, dan tidak dibagikan.**

### Skrip berbahaya

- **`sipp/dbtunnelingpnsgh1+.php`**: tunnel HTTP SQLyog (2017), tidak diblokir `.htaccess`, jadi menjadi proxy DB publik.
  - **Jangan ikut dipindah atau dideploy.** Skrip ini masuk ZIP terenkripsi.
  - **Hapus juga dari server produksi**, setelah dikonfirmasi ke admin SIPP. Skrip ini bukan bagian SIPP standar MA.
- **`sipp/php.ini`** menyalakan `allow_url_include=On` dan `asp_tags=On`. `index.php` memakai `ENVIRONMENT='development'`. `Encrypt.php` lokal jatuh ke base64.
  - **Isi SIPP di disk tidak boleh dideploy apa adanya.**
  - SIPP butuh PHP 5.6/7.x.
  - `Century Gothic.ttf` ditambahkan secara lokal. Ini font komersial, cek lisensinya.
- **`hotspot/ratio2/index.php`**: rusak di PHP 8 dan memuat password root. Skrip ini dikeluarkan dari hotspot dan dimasukkan ke ZIP terenkripsi. Iframe ratio2 di hotspot memang sudah rusak sebelumnya.
- **`public_html/.well-known.zip`** kemungkinan juga ada di web root produksi, sehingga bisa diunduh publik. Cek dan hapus dari server produksi.
- **`media.pn-gunungsugih.go.id/index.php`** menampilkan daftar semua file, termasuk foto pegawai. Jangan dideploy sebagai index publik.

### Celah data yang wajib diunduh dari produksi sebelum hosting dimatikan

Bagian ini butuh akses jaringan, jadi dikerjakan oleh pengguna.

**Host media**
- `uploads/terkini`: 326 `tb_post.image`, tahun 2018–2023.
- `uploads/galeri`: 56 `tb_media`, ditambah 2 link di HTML.
- `uploads/slideshow`: 10 file.
- `uploads/dokumen`: 12 `tb_files`.
- `public/images`: 40 `pn_media_*`.
- `public/file`.

**Host utama**
- `/home2/pngs/beta.pn-gunungsugih.go.id`, termasuk `storage/app/public/uploads`.
- File untuk `tb_relaas` (8), `tb_tilang` (1), dan `tb_files_zona` (1).

**Gambar Joomla `images/...`**
- 935 dari 1.033 path tidak ada di backup produksi public_html.
- Minta backup Joomla yang lebih lama, atau cek home directory di server.
- 98 path bisa diisi dengan **menyalin** file dari `uploads/terkini` ke `web/public/images/` (tindak lanjut tim web/).

Jangan hapus `_arsip/media/laravel9-thumbnails.zip` maupun `beta-gunungsugih.zip` sebelum semua file di atas berhasil ditarik.

### Branding pengadilan lain

**Sudah ada di web/ (perlu diganti tim web/)**
- `web/public/assets/legacy/images/rolemodel.jpg`: PN Amlapura. Dipakai di `HomeContent.php` baris 41–44 dan 117.
- `web/public/assets/legacy/images/popup.jpg`: PN Sukadana.
- `eksekusiriil.jpg`, `ptsponcall.jpg`, `layanan-prioritas.jpg`: logonya belum diverifikasi.

**Masuk ZIP**
- `agen_perubahan.png` dan `jam_layanan.jpg` (PN Amlapura).
- `realisasi-anggaran.jpg` (PN Gianyar).
- `siwas-tabanan.png`.
- Background bertema Bali.
- PSD berisi teks Sukadana, Gianyar, Bangli, Tabanan.
- Gambar `rembang.*` dan alt text "PN Rembang" di hotspot. Judul hotspot masih "Kelas II"; kelas saat ini IB.
- Config PN Tanjungkarang dan `Supercms.php:213` (pt-tanjungkarang).
- README "Pn Sukadana" di Laravel 9.

**Di DB (perlu review konten, jangan dihapus)**
- `tb_files`: 2 PDF PN Gianyar.
- `tb_pages`: 5 baris Gianyar dan 1 baris Sukadana.
- `tb_zona_integritas`: gambar pn-gianyar dan 116 link pn-rotendao.
- Nama file "PN Metro" di `uploads/terkini`: cukup ditandai, jangan dihapus.

### Catatan lain untuk tim web/

- Satu link `menu_navigasi` berbentuk `/pengumuman/detail/{slug}/{md5}` akan 404, karena route di web/ memakai `whereNumber('id')`.
- `web/public/images` belum ada.
- Baseline penghitung pengunjung (437933) tersimpan di `visitor-stats.json` di dalam ZIP public_html.
- Agen sebelumnya membuat file sementara di luar repo: `%TEMP%\q_review.sql`, `/tmp/q.sql`, `/tmp/rv/`, `/tmp/fa_idx/`. File ini boleh dihapus oleh pengguna.

## 7. Urutan eksekusi

Jalankan semua langkah dalam **satu sesi terminal Git Bash** karena variabel di bawah dipakai di setiap langkah. Kerjakan langkah per langkah dengan persetujuan pengguna.

```bash
R=/e/WEBSITE/pn-gunungsugih.go.id
A=$R/_arsip
SZ="/c/Program Files/7-Zip/7z.exe"
```

**Syarat yang harus dipenuhi sebelum mulai:**
- (a) Pengguna menyetujui rencana ini.
- (b) Untuk menghapus public_html: web/ sudah menyamai fitur situs publik.
- (c) Untuk menghapus CI3: fitur admin di web/ sudah disetujui.
- (d) Untuk menghapus supercms-ci4: konfirmasi dari pengguna, karena aplikasi ini masih dipakai hari ini.
- (e) Tim web/ setuju menerima `public/hotspot/` dan `banner-pengadilan.png`.

**1. Hentikan server dev lama.** Port 8000, 5173, dan 8082 tetap hidup.
```bash
netstat -ano | grep LISTENING | grep -E ':(8080|8081|8083|8084) '
# Saat diperiksa: 8080 = PID 15872 (public_html), 8081 = PID 20940 (supercms-legacy), 8084 tidak aktif. Cek ulang PID-nya!
taskkill //PID 15872 //F
taskkill //PID 20940 //F
netstat -ano | grep LISTENING | grep -E ':(8000|5173|8082) '   # harus tetap ada
```

**2. Cek ruang disk dan jaring pengaman.**
```bash
df -h /e                                     # sekarang 26G bebas; butuh minimal 1G (arsip baru ±210 MB)
ls -l /e/WEBSITE/pn-gunungsugih.go.id.rar    # backup penuh 1,9 GB harus ada
```

**3. Buat struktur `_arsip`.**
```bash
mkdir -p "$A"/{kode,backups/laravel9,database,media,brand,desain-pn-gunungsugih/raw,supercms-ci3}
```

**4. Uji arsip yang sudah ada, lalu pindahkan utuh.** Ini rename di volume yang sama, jadi tidak memakan ruang tambahan.
```bash
cd "$R"
for z in public_html/.well-known.zip public_html/assets.zip pn-gunungsugih.go.id/beta-gunungsugih.zip \
         pn-gunungsugih.go.id/backupweb_16mei2026.zip pn-gunungsugih.go.id/.well-known.zip; do
  unzip -tq "$z" || { echo "RUSAK: $z"; break; }
done
tar -tf pn-gunungsugih.go.id/20240305230512.nb3 | wc -l      # harus 66
mv public_html/.well-known.zip                  "$A/backups/public_html-hosting-backup-2026-03.zip"
mv public_html/assets.zip                       "$A/backups/public_html-assets-2024-06.zip"
mv pn-gunungsugih.go.id/beta-gunungsugih.zip    "$A/backups/laravel9/beta-gunungsugih_2026-06-17.zip"
mv pn-gunungsugih.go.id/backupweb_16mei2026.zip "$A/backups/laravel9/backupweb_16mei2026.zip"
mv pn-gunungsugih.go.id/.well-known.zip         "$A/backups/laravel9/laravel9-site_2024-06.zip"
mv pn-gunungsugih.go.id/20240305230512.nb3      "$A/database/pn-sukadana-navicat-20240305.nb3"
```

**5. Selamatkan foto, dokumen, dan file brand.**
```bash
cd "$R"
md5sum public_html/assets/app/images/logo-pngns-warna.png supercms.pn-gunungsugih.go.id/assets/img/logo-pngns.png \
       supercms-ci4/public/assets/img/logo-pngns.png        # ketiganya harus 3b3fc78c9e19907747e2ea87e9a99f66
mv public_html/assets/app/images/logo-pngns-warna.png "$A/brand/logo-pngns-master-3543px.png"
mv public_html/logo-gns.png "$A/brand/logo-gns_public_html-root.png"
mv public_html/images "$A/brand/public_html-images"
G=public_html/assets/global/images
mv "$G/logo" "$A/desain-pn-gunungsugih/logo"
mv "$G/raw/logo.psd" "$A/desain-pn-gunungsugih/raw/"
mv "$G"/{banner-pengadilan.png,awasiwas.jpg,awasiwas.psd,faq.png,eksekusiriil.png,suratgugatan-pn.png} "$A/desain-pn-gunungsugih/"
L=pn-gunungsugih.go.id/public/assets/global/images/banner-pengadilan.png
cmp "$L" "$A/desain-pn-gunungsugih/banner-pengadilan.png" && [ ! -e web/public/assets/legacy/images/banner-pengadilan.png ] \
  && mv "$L" web/public/assets/legacy/images/
mv supercms.pn-gunungsugih.go.id/uploads/dokumen "$A/supercms-ci3/uploads-dokumen"
mv supercms.pn-gunungsugih.go.id/uploads/users   "$A/supercms-ci3/uploads-users"
```

**6. Arsipkan thumbnail Laravel 9.** Format ZIP mode store tanpa enkripsi, jadi bisa diuji dengan `unzip -t`.
```bash
cd "$R/pn-gunungsugih.go.id/storage/app/public"
"$SZ" a -tzip -mx=0 "$A/media/laravel9-thumbnails.zip" thumbnails
unzip -tq "$A/media/laravel9-thumbnails.zip"
find thumbnails -type f | wc -l                                  # 1266
unzip -Z1 "$A/media/laravel9-thumbnails.zip" | grep -vc '/$'     # harus sama: 1266
rm -rf thumbnails                                                # hanya jika dua angka di atas sama
```

**7. Pisahkan file ekstra SIPP, lalu pindahkan SIPP.**
```bash
cd "$R/public_html"
grep -rln "config_LAMA" sipp --include=*.php                     # harus kosong; kalau tidak, JANGAN pindahkan config_LAMA
mkdir -p _ekstra/sipp/application/config
mv "sipp/dbtunnelingpnsgh1+.php" sipp/robot.txt sipp/.htaccess.bak-codex-20260509-* _ekstra/sipp/
mv sipp/application/config/config_LAMA.php _ekstra/sipp/application/config/
rm -f sipp/error_log sipp/.ftpquota sipp/application/cache/sess_* sipp/resources/css/.DS_Store
[ ! -e "$R/sipp.pn-gunungsugih.go.id" ] && mv sipp "$R/sipp.pn-gunungsugih.go.id"
```

**8. Pindahkan hotspot** (setelah tim web/ setuju).
```bash
cd "$R/public_html"
rm -f hotspot/error_log hotspot/ratio2/error_log
mkdir -p _ekstra/hotspot && mv hotspot/ratio2 _ekstra/hotspot/ratio2
[ ! -e "$R/web/public/hotspot" ] && mv hotspot "$R/web/public/hotspot"
# Alternatif kalau tim web/ menolak: mv hotspot "$R/hotspot.pn-gunungsugih.go.id" lalu tambahkan Alias /hotspot di vhost
```

**9. Buang sampah di dalam folder aplikasi lama.** Ini dilakukan sebelum ZIP dibuat supaya sampah tidak ikut masuk.
```bash
cd "$R/public_html" && find . -name .DS_Store -type f -delete && rm -f favicon.ico error_log \
  && rmdir email logs cgi-bin .well-known/acme-challenge .well-known
cd "$R/supercms.pn-gunungsugih.go.id" && find . -name .DS_Store -type f -delete \
  && rmdir cgi-bin .well-known/acme-challenge .well-known; rmdir uploads 2>/dev/null; ls -la uploads 2>/dev/null
cd "$R/pn-gunungsugih.go.id" && find __MACOSX -type f ! -name '._*'    # harus hanya 2 .htaccess phpunit
rm -rf "$R/pn-gunungsugih.go.id/__MACOSX" "$R/pn-gunungsugih.go.id/vendor"
cd "$R/pn-gunungsugih.go.id" && rm -f storage/logs/laravel.log public/error_log \
  && rm -rf storage/framework/sessions/* storage/framework/views/* \
  && find . -name .DS_Store -type f -delete && rmdir .well-known/acme-challenge .well-known cgi-bin
cd "$R/supercms-ci4" && rm -rf vendor \
  && rm -f writable/session/ci_session* writable/debugbar/debugbar_*.json writable/logs/log-*.log
```

**10. Simpan daftar media 404, buang log root, dan pindahkan ci3-router ke dalam folder CI3.**
```bash
cd "$R"
grep -o 'GET /uploads/[^ ]*' php-8082.err.log | sort -u > "$A/media/missing-media-8082.txt"
rm -f php-808[0-4].err.log php-808[0-4].out.log
mkdir -p supercms.pn-gunungsugih.go.id/_ekstra/claude-dev-server
mv .claude/dev-server/ci3-router.php supercms.pn-gunungsugih.go.id/_ekstra/claude-dev-server/ && rmdir .claude/dev-server
```

**11. Buat ZIP kode terenkripsi AES-256.** `-p` akan meminta password. Kalau prompt tidak muncul di mintty, tambahkan prefix `winpty`. Simpan password-nya di password manager.
```bash
cd "$R"
winpty "$SZ" a -tzip -mx=7 -mem=AES256 -p "$A/kode/public_html-kode-20261020.zip"   public_html '-xr!.DS_Store' '-xr!__MACOSX'
winpty "$SZ" a -tzip -mx=7 -mem=AES256 -p "$A/kode/supercms-ci3-kode-20261020.zip" supercms.pn-gunungsugih.go.id '-xr!.DS_Store'
winpty "$SZ" a -tzip -mx=7 -mem=AES256 -p "$A/kode/supercms-ci4-kode-20261020.zip" supercms-ci4 '-x!supercms-ci4/vendor' '-xr!.DS_Store'
winpty "$SZ" a -tzip -mx=7 -mem=AES256 -p "$A/kode/laravel9-kode-20261020.zip"     pn-gunungsugih.go.id \
  '-x!pn-gunungsugih.go.id/vendor' '-x!pn-gunungsugih.go.id/__MACOSX' '-xr!.DS_Store'
ls -lh "$A/kode"            # perkiraan total ±140–170 MB
```

**12. Verifikasi ZIP.** `unzip -t` dari Info-ZIP tidak bisa menguji entri AES (metode 99), jadi integritasnya diuji dengan `7z t`. Jumlah file dicocokkan dengan `unzip -Z1`.
```bash
for z in "$A"/kode/*.zip; do echo "== $z"; winpty "$SZ" t -p "$z" | tail -2; done    # harus "Everything is Ok"
for d in public_html supercms.pn-gunungsugih.go.id supercms-ci4 pn-gunungsugih.go.id; do
  printf '%-32s disk=%s\n' "$d" "$(find "$R/$d" -type f | wc -l)"; done
for z in "$A"/kode/*.zip; do printf '%-50s zip=%s\n' "$(basename "$z")" "$(unzip -Z1 "$z" | grep -vc '/$')"; done
unzip -Z1 "$A/kode/laravel9-kode-20261020.zip" | grep -cE '^pn-gunungsugih.go.id/(vendor|__MACOSX)/'   # harus 0
```

**13. Hapus folder lama.** Hanya setelah langkah 12 lolos dan syarat (b), (c), dan (d) terpenuhi.
```bash
cd "$R"
[ ! -e public_html/sipp ] && [ ! -e public_html/hotspot ] && [ ! -e public_html/images ] && rm -rf public_html
rm -rf pn-gunungsugih.go.id
rm -rf supercms-ci4                      # setelah konfirmasi (d)
rm -rf supercms.pn-gunungsugih.go.id     # setelah paritas admin web/ disetujui (c)
df -h /e                                 # harapan: ±35 GB lebih lega
```

**14. Rapikan konfigurasi dan dokumentasi.**
- `.claude/launch.json`: hapus entri `website-publik`, `supercms-legacy`, dan `cms-ci4`. Pertahankan `web-app`, `web-vite`, dan `media`.
- Tulis ulang `CLAUDE.md` dan buat `README.md` di root. Isi README: peta folder, catatan "SIPP = salinan dev lokal; versi produksi asli ada di `_arsip/backups/public_html-hosting-backup-2026-03.zip`", dan lokasi `_arsip`.
- Perbarui memory note `local-php-runtime.md` karena isinya masih menyebut flag intl untuk CMS CI4.
- Rotasi API key di `.claude/settings.json`.
- Salin `_arsip/` ke penyimpanan eksternal dengan akses terbatas.

**15. Cek akhir.**
- web/ di `:8000` terbuka.
- Media di `:8082` menyajikan foto `uploads/pegawai` dan `uploads/terkini`.
- `ls "$R"` sesuai dengan struktur di bagian 1.