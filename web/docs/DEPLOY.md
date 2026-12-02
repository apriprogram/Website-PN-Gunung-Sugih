# Panduan Deploy — Website & Panel Admin PN Gunung Sugih (hosting cPanel)

Panduan ini ditujukan untuk **admin TI pengadilan**. Isinya langkah demi langkah memasang aplikasi `web/`
(Laravel 12 + Inertia/React) di hosting cPanel/CloudLinux `pn-gunungsugih.go.id`. Aplikasi ini menggantikan
situs lama di `public_html` dan CMS lama.

> **Status:** aplikasi **belum pernah dideploy**. Kerjakan bagian 1 (checklist sebelum go-live) dulu, lalu bagian 2–9
> berurutan. Semua nilai rahasia di panduan ini berupa placeholder (`ISI_…`, `CPUSER`). Jangan pernah menulis password
> asli ke dokumen, chat, atau ZIP.

Hal penting tentang aplikasi:

- **Database tidak diubah.** Aplikasi memakai database `pngs_webpn` yang **sudah ada di server** apa adanya: tanpa
  migrasi, tanpa impor. **Jangan** mengimpor dump lokal ke produksi, karena data di server lebih baru. Jangan pernah
  menjalankan `php artisan migrate`, `migrate:fresh`, atau `db:seed`.
- **Foto & dokumen** tetap di subdomain `media.pn-gunungsugih.go.id` (folder `uploads/`). Aplikasi menulis ke folder
  itu lewat `MEDIA_ROOT`. Kolom database hanya menyimpan nama file.
- **Jadwal sidang** dibaca **read-only** dari database SIPP. SIPP tetap aplikasi terpisah.
- Tidak butuh cron job, queue worker, Node.js, atau Redis di server.

## Daftar isi

0. [Gambaran struktur di server](#0-gambaran-struktur-di-server)
1. [Checklist sebelum go-live (wajib)](#1-checklist-sebelum-go-live-wajib)
2. [PHP: MultiPHP Manager, extension, dan INI](#2-php-multiphp-manager-extension-dan-ini)
3. [Membuat paket ZIP di komputer lokal](#3-membuat-paket-zip-di-komputer-lokal)
4. [Unggah, ekstrak, dan izin folder](#4-unggah-ekstrak-dan-izin-folder)
5. [File `.env` produksi](#5-file-env-produksi)
6. [Document root: `public_html`, `index.php`, dan `.htaccess`](#6-document-root-public_html-indexphp-dan-htaccess)
7. [Perintah artisan di server](#7-perintah-artisan-di-server)
8. [Hotspot, SIPP, dan subdomain lain](#8-hotspot-sipp-dan-subdomain-lain)
9. [Uji asap setelah deploy](#9-uji-asap-setelah-deploy)
10. [Rencana rollback ke situs lama](#10-rencana-rollback-ke-situs-lama)
11. [Rilis berikutnya (update)](#11-rilis-berikutnya-update)
12. [Risiko & catatan yang diketahui](#12-risiko--catatan-yang-diketahui)

---

## 0. Gambaran struktur di server

```
/home2/CPUSER/                          ← Home Directory akun cPanel (cek di cPanel → General Information)
├── pngs-web/                           ← KODE APLIKASI (isi ZIP). Di luar public_html, tidak bisa dibuka dari web.
│   ├── app/  bootstrap/  config/  lang/  resources/views/  routes/  vendor/  artisan
│   ├── public/                         ← sumber aset publik; isinya disalin ke public_html (bagian 6)
│   ├── storage/                        ← log, sesi, cache (harus bisa ditulis)
│   └── .env                            ← konfigurasi produksi (dibuat manual di server, RAHASIA)
├── public_html/                        ← document root pn-gunungsugih.go.id
│   ├── index.php                       ← versi khusus yang menunjuk ke ../pngs-web (bagian 6.3)
│   ├── .htaccess  favicon.png  robots.txt
│   ├── build/  assets/  brand/         ← disalin dari pngs-web/public/
│   ├── sipp/  jdih/  kgb/  peradilan/  email/      ← document root subdomain lain: JANGAN DISENTUH
│   ├── hotspot/  AMPUH_PNGns_2024/     ← portal WiFi/IKM (bagian 8.1)
│   └── .well-known/  cgi-bin/          ← milik cPanel (AutoSSL); jangan dihapus
├── media.pn-gunungsugih.go.id/         ← document root subdomain media (lokasi pastinya: cPanel → Domains)
│   └── uploads/{terkini,publikasi,dokumen,pegawai,slideshow,galeri,users}
└── situs-lama-YYYYMMDD/                ← file situs lama yang dipindah dari public_html (untuk rollback)
```

**Kenapa tidak mengganti `public_html` dengan symlink ke `pngs-web/public`?** Berdasarkan backup hosting Maret 2026,
`public_html` juga menjadi document root subdomain lain: `sipp/` (PHP 5.6), `jdih/`, `kgb/`, `peradilan/`, `email/`,
serta folder `hotspot/` dan `AMPUH_PNGns_2024/`. Mengganti `public_html` akan mematikan semuanya. Karena itu
`public_html` tetap berupa folder. Yang diganti hanya file situs lama di akarnya. Isi `public_html` di server bisa saja
sudah berubah sejak backup itu, jadi **periksa isi aktualnya dulu**.

---

## 1. Checklist sebelum go-live (wajib)

Centang semuanya sebelum mengganti situs lama.

### 1.1 Backup

- [ ] cPanel → **Backup** (atau Backup Wizard): unduh **Home Directory** penuh dan **MySQL database** `pngs_webpn`
      (juga database SIPP, jdih, kgb, peradilan). Simpan terenkripsi di luar server.
- [ ] Catat versi PHP setiap domain/subdomain di **MultiPHP Manager**. Saat backup Maret 2026: domain utama `ea-php81`,
      `sipp/` `ea-php56`, `jdih/` `kgb/` `email/` `ea-php80`, dan `peradilan/` tanpa handler sendiri (ikut domain utama).

### 1.2 Unduh file media yang hanya ada di server lama

Sekitar 414 file yang dirujuk database dan ±975 gambar di HTML konten **tidak ada di salinan lokal mana pun**. Rincian
lengkapnya di [`rencana-rapikan-direktori.md` §6, "Celah data yang wajib diunduh dari produksi"](rencana-rapikan-direktori.md#6-risiko-dan-temuan-keamanan):

- [ ] host media `uploads/terkini` (326 gambar berita 2018–2023), `uploads/galeri` (56), `uploads/slideshow` (10),
      `uploads/dokumen` (12), `public/images` (40 `pn_media_*`), `public/file`;
- [ ] host utama: `/home2/CPUSER/beta.pn-gunungsugih.go.id` (termasuk `storage/app/public/uploads`), file untuk
      `tb_relaas` (8), `tb_tilang` (1), dan `tb_files_zona` (1);
- [ ] gambar Joomla `images/...`: 935 dari 1.033 path tidak ada di backup. Cari di home directory server atau backup
      Joomla yang lebih lama.

Unduh lewat cPanel **File Manager → Compress → Download** atau SFTP. **Jangan menimpa** folder `uploads/` di server
dengan salinan lokal, karena salinan lokal justru kurang lengkap.

### 1.3 Hapus skrip & arsip berbahaya dari server produksi

- [ ] `public_html/sipp/dbtunnelingpnsgh1+.php`: tunnel HTTP SQLyog yang menjadi proxy database publik. Hapus
      **setelah dikonfirmasi admin SIPP** (bukan bagian SIPP standar MA).
- [ ] `public_html/.well-known.zip`: backup penuh public_html yang memuat kredensial dan bisa diunduh publik. Hapus.
- [ ] Temuan tambahan dari isi backup yang sama (hapus setelah dikonfirmasi pemiliknya):
  - `public_html/hotspot.zip`: memuat salinan `ratio2` beserta password;
  - `public_html/hotspot/ratio2/` dan `public_html/AMPUH_PNGns_2024/ratio2/`: `index.php` memuat password root MySQL
    tertulis langsung di kode, dan sudah rusak di PHP 8.
- [ ] Laporkan ke admin SIPP: `public_html/sipp/php.ini` menyalakan `allow_url_include=On` dan `asp_tags=On`.
- [ ] Setelah dihapus, pastikan alamatnya mengembalikan 404, mis. `https://pn-gunungsugih.go.id/.well-known.zip`.

### 1.4 Rotasi kredensial lama yang bocor di arsip

Nilai berikut pernah tersimpan di ZIP/arsip, dan `.well-known.zip` bahkan bisa diunduh publik. Anggap semuanya
**sudah bocor**. Ganti password, lalu perbarui konfigurasi aplikasi yang memakainya. **Koordinasikan dulu** dengan pemilik
aplikasi (SIPP, jdih, kgb, peradilan), karena mengganti password database tanpa memperbarui konfigurasinya akan mematikan
aplikasi tersebut.

- [ ] Password user MySQL yang dipakai `pngs_webpn` dan `pngs_sipp` (tercantum di `.env` Laravel 9 lama). Untuk aplikasi
      baru, **buat user MySQL baru** (bagian 5.2). Jangan memakai ulang user lama.
- [ ] Password root/user MySQL yang tertulis di `hotspot/ratio2/index.php`.
- [ ] Password database SIPP produksi dan `encryption_key` SIPP (`sipp/application/config/…`).
- [ ] Konfigurasi `kgb/`, `peradilan/`, dan `jdih/v1/configuration.php` (ikut di `.well-known.zip`).
- [ ] SuperCMS CI3: `encryption_key`, reCAPTCHA site/secret key. Kredensial SMTP di `MY_Email.php` milik **PN Denpasar**,
      jadi beritahu PN Denpasar agar mereka merotasinya.
- [ ] Password akun cPanel dan akun FTP. Hapus akun FTP yang tidak dipakai.
- [ ] Akun admin website (`tb_users`): hash SHA-1 lama ikut di dump database. Setelah go-live, minta setiap admin login
      lalu **mengganti password** lewat menu Profil, dan nonaktifkan akun yang tidak dipakai.
- [ ] (Komputer pengembang) API key di `.claude/settings.json`.

### 1.5 Server media

- [ ] Pastikan `https://media.pn-gunungsugih.go.id/index.php` (skrip **daftar semua file**, termasuk foto pegawai)
      **tidak ada / tidak publik** di server. Skrip itu hanya untuk pengembangan lokal, jadi jangan diunggah. Kalau
      terlanjur ada, hapus.
- [ ] Buat `uploads/.htaccess` di subdomain media agar folder tidak bisa dijelajahi dan skrip tidak bisa dijalankan:

  ```apache
  # media.pn-gunungsugih.go.id/uploads/.htaccess
  Options -Indexes
  <FilesMatch "\.(php[0-9]?|phtml|phar|pht|phps|cgi|pl|py|sh|asp|aspx|jsp|shtml)$">
      Require all denied
  </FilesMatch>
  ```

- [ ] Folder `uploads/terkini`, `publikasi`, `dokumen`, `pegawai`, `slideshow`, `galeri`, `users` ada, dimiliki user
      cPanel, dan bisa ditulis (izin 755).

### 1.6 Lain-lain

- [ ] SSL aktif (cPanel → **SSL/TLS Status** → AutoSSL) untuk `pn-gunungsugih.go.id`, `www.`, dan `media.`.
- [ ] Bila memakai **Cloudflare** (cek: header respons `server: cloudflare` / `cf-ray`, atau nameserver `*.ns.cloudflare.com`):
  - mode SSL/TLS **Full (strict)**, bukan Flexible;
  - isi `TRUSTED_PROXIES=cloudflare` di `.env` (bagian 5);
  - cocokkan daftar IP di `config/trustedproxy.php` dengan <https://www.cloudflare.com/ips/>.
- [ ] Konten yang menyebut pengadilan lain sudah ditinjau lewat panel admin (FAQ id 1, 4–7, 9 menyebut PN Tabanan; menu
      "Denda Tilang" menaut ke pn-gedongtataan). Ini tidak memblokir go-live, tetapi sebaiknya dibereskan.
- [ ] Jadwalkan deploy di luar jam layanan. Siapkan juga pengumuman singkat bila panel admin tidak bisa dipakai sebentar.

---

## 2. PHP: MultiPHP Manager, extension, dan INI

### 2.1 Pilih PHP ≥ 8.2

1. cPanel → **MultiPHP Manager**.
2. **Sebelum** mengubah domain utama: folder di dalam `public_html` yang tidak punya handler PHP sendiri
   (`peradilan/`, `hotspot/`, `AMPUH_PNGns_2024/`) **ikut versi domain utama**. Bila `peradilan` terdaftar sebagai
   subdomain di MultiPHP Manager, setel versinya **secara eksplisit** ke versi yang berjalan sekarang (`ea-php81`).
   cPanel lalu menulis handler di `peradilan/.htaccess`, sehingga versinya tidak ikut berubah.
3. Centang **hanya** `pn-gunungsugih.go.id` (jangan `sipp.`, `jdih.`, `kgb.`, `email.`). Pilih **PHP 8.2** (`ea-php82`)
   atau 8.3, lalu **Apply**. Aplikasi dikunci ke PHP 8.2 (`composer.json` → `platform.php = 8.2.12`), dan 8.3 juga bisa.
4. cPanel menulis blok handler di `public_html/.htaccess`:

   ```apache
   # php -- BEGIN cPanel-generated handler, do not edit
   # Set the “ea-php82” package as the default “PHP” programming language.
   <IfModule mime_module>
     AddHandler application/x-httpd-ea-php82 .php .php8 .phtml
   </IfModule>
   # php -- END cPanel-generated handler, do not edit
   ```

   Blok ini **hilang** saat `.htaccess` diganti dengan versi Laravel (bagian 6.4). Karena itu, **setelah** mengganti
   `.htaccess`, buka MultiPHP Manager lagi dan **Apply** ulang PHP 8.2. Pastikan blok di atas ada di bagian bawah file.
5. Setelah diganti, buka `peradilan`, `/hotspot/`, dan `/AMPUH_PNGns_2024/` untuk memastikan tidak ada error.

> Di server CloudLinux yang memakai **PHP Selector** (alt-php), versi dan extension diatur di cPanel →
> **Select PHP Version**. Langkahnya sama: pilih 8.2 atau 8.3, lalu centang extension di bawah.

### 2.2 Extension yang wajib aktif

| Wajib | Untuk |
|---|---|
| `ctype`, `filter`, `hash`, `pcre`, `session`, `tokenizer`, `json` | inti Laravel |
| `mbstring`, `openssl` | inti Laravel, enkripsi cookie/sesi, `LegacyText` (konversi charset) |
| `pdo`, `pdo_mysql` (dan `mysqlnd`) | database `pngs_webpn` & SIPP |
| `dom`, `xml`, `libxml`, `simplexml` | Laravel, feed RSS Mahkamah Agung/Badilum di beranda |
| `fileinfo` | deteksi jenis file unggahan (`MediaStorage`) |
| `curl` | HTTP client (mengambil feed RSS) |

Disarankan juga: `opcache` (performa), `intl` (opsional), dan `zip` (hanya bila menjalankan Composer di server).

Cara memeriksa lewat cPanel → **Terminal** (atau SSH). Hindari membuat file `phpinfo()` publik. Kalau terpaksa,
hapus segera setelah dipakai.

```bash
/opt/cpanel/ea-php82/root/usr/bin/php -v      # EasyApache 4
/opt/cpanel/ea-php82/root/usr/bin/php -m      # daftar extension
# CloudLinux alt-php: /opt/alt/php82/usr/bin/php -m
```

Pada EasyApache 4, extension dipasang oleh penyedia hosting/WHM. Minta mereka memasang yang belum ada.

### 2.3 MultiPHP INI Editor (domain `pn-gunungsugih.go.id`)

| Direktif | Nilai | Alasan |
|---|---|---|
| `memory_limit` | `256M` | |
| `upload_max_filesize` | `20M` | lampiran halaman maks. 20 MB per berkas |
| `post_max_size` | `40M` | unggahan foto galeri dibatch ≤ 30–38 MB per permintaan |
| `max_file_uploads` | `20` | galeri menerima maks. 20 file per permintaan |
| `max_execution_time` | `60` | |
| `max_input_vars` | `3000` | |
| `display_errors` | `Off` | error hanya ke log |
| `file_uploads` | `On` | |

### 2.4 PHP di Terminal (CLI)

Perintah `php` di Terminal bisa berbeda versinya dari PHP web. Semua perintah di panduan ini memakai variabel `PHP`:

```bash
PHP=/opt/cpanel/ea-php82/root/usr/bin/php     # atau /opt/alt/php82/usr/bin/php (CloudLinux alt-php)
$PHP -v                                        # harus 8.2.x atau lebih baru
```

---

## 3. Membuat paket ZIP di komputer lokal

Paket dibuat di komputer pengembang, bukan di server. Server tidak butuh Node.js maupun Composer.

Prasyarat lokal: PHP ≥ 8.2, Composer 2, Node 24 + npm, dan 7-Zip (Windows, di `C:\Program Files\7-Zip`) atau
`zip`/`unzip` (Linux/macOS). Jalankan dari Git Bash/terminal:

```bash
cd web
npm ci                                   # sekali saja, bila node_modules belum ada
bash scripts/build-deploy-zip.sh         # hasil: web/deploy/pngs-web-YYYYMMDD-HHMM.zip (+ .sha256)
```

Opsi: `--skip-npm` (pakai `public/build` yang sudah ada), `--offline` (Composer dilarang mengakses jaringan, memakai
`vendor/` lokal), `-o FOLDER` (lokasi hasil), dan `--keep-staging` (simpan folder sementara untuk diperiksa).

Yang dikerjakan skrip:

1. `npx tsc --noEmit` lalu `npm run build`, yang menghasilkan `public/build/`.
2. Menyalin **hanya** yang dibutuhkan server ke folder sementara: `app`, `bootstrap`, `config`, `database` (tanpa
   `migrations`, agar `migrate` tidak bisa membuat tabel di database legacy), `lang`, `public` (tanpa `hot`),
   `resources/views`, `routes`, `vendor`, `artisan`, `composer.json/lock`, serta kerangka `storage/` kosong.
3. `composer install --no-dev --optimize-autoloader` di folder sementara. Paket dev (phpunit, pail, sail, dll.) dibuang.
4. Memastikan aplikasi bisa di-boot tanpa paket dev (`artisan route:list`), lalu membuat ZIP, mengujinya dengan
   `7z t`, dan memeriksa daftar isinya. Skrip **gagal** bila ada `.env`, `node_modules`, `tests`, `docs`, `public/hot`,
   isi `storage/logs|sessions|cache|views`, atau paket dev di dalam ZIP.
5. Menulis checksum SHA-256 di samping ZIP.

Isi ZIP berada dalam satu folder induk `pngs-web-YYYYMMDD-HHMM/`.

**Tanpa skrip** (mis. di Linux tanpa bash yang sesuai), lakukan hal yang sama secara manual:

```bash
cd web && npx tsc --noEmit && npm run build
# salin item di langkah 2 ke folder baru (JANGAN ikut .env, node_modules, tests, docs, public/hot), lalu di folder itu:
composer install --no-dev --optimize-autoloader --no-interaction
```

---

## 4. Unggah, ekstrak, dan izin folder

1. cPanel → **File Manager** → buka Home Directory (`/home2/CPUSER`, **bukan** `public_html`) → **Upload** ZIP.
2. Cocokkan checksum di Terminal: `sha256sum pngs-web-*.zip`. Hasilnya harus sama dengan isi file `.sha256`.
3. Klik kanan ZIP → **Extract**. Hasilnya folder `pngs-web-YYYYMMDD-HHMM/`. Untuk deploy pertama, ganti namanya
   menjadi `pngs-web`. Hapus ZIP dari server setelah diekstrak.
4. Izin file. Di cPanel/CloudLinux, PHP berjalan sebagai user akun (suPHP/LSAPI/PHP-FPM), jadi 755/644 sudah cukup.
   **Jangan memakai 777**: suPHP/CloudLinux menolak file/folder 777 dan hasilnya error 500.

   ```bash
   cd ~/pngs-web
   find . -type d -exec chmod 755 {} \;
   find . -type f -exec chmod 644 {} \;
   ```

   Folder **`storage/`** (log, sesi, cache, view) dan **`bootstrap/cache/`** harus bisa ditulis oleh user akun. Pemilik
   file hasil ekstrak sudah user akun, jadi 755 cukup. Setelah `.env` dibuat (bagian 5): `chmod 600 .env` (atau `640`).

---

## 5. File `.env` produksi

### 5.1 Isi

Buat `~/pngs-web/.env` lewat File Manager (**+ File**), lalu isi dengan templat di bawah. Ganti semua placeholder.
`.env` **tidak pernah** ikut ZIP dan tidak boleh disalin dari komputer lokal.

```dotenv
APP_NAME="PN Gunung Sugih"
APP_ENV=production
APP_KEY=
APP_DEBUG=false
# Domain kanonis situs (https). Samakan dengan yang dipakai situs lama (dengan atau tanpa www).
APP_URL=https://pn-gunungsugih.go.id
APP_TIMEZONE=Asia/Jakarta
APP_LOCALE=id
APP_FALLBACK_LOCALE=id
APP_FAKER_LOCALE=id_ID
APP_MAINTENANCE_DRIVER=file

BCRYPT_ROUNDS=12

# Log harian di storage/logs/laravel-YYYY-MM-DD.log, disimpan 14 hari.
LOG_CHANNEL=stack
LOG_STACK=daily
LOG_DAILY_DAYS=14
LOG_LEVEL=warning
LOG_DEPRECATIONS_CHANNEL=null

# Database utama (sudah ada di server). Nama database di server lama: pngs_webpn (cek cPanel → MySQL Databases).
DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=pngs_webpn
DB_USERNAME=ISI_USER_DB_WEB
DB_PASSWORD="ISI_PASSWORD_DB_WEB"

# Database SIPP, hanya dibaca (jadwal sidang). Pakai user MySQL khusus dengan hak SELECT saja.
SIPP_DB_HOST=localhost
SIPP_DB_PORT=3306
SIPP_DB_DATABASE=ISI_NAMA_DB_SIPP
SIPP_DB_USERNAME=ISI_USER_DB_SIPP_READONLY
SIPP_DB_PASSWORD="ISI_PASSWORD_DB_SIPP_READONLY"

# Server media: path ABSOLUT ke folder uploads subdomain media, dan URL publiknya.
MEDIA_ROOT=/home2/CPUSER/media.pn-gunungsugih.go.id/uploads
MEDIA_URL=https://media.pn-gunungsugih.go.id/uploads

# Sesi & cache disimpan di file (database legacy tidak punya tabel sessions/cache).
SESSION_DRIVER=file
SESSION_LIFETIME=120
SESSION_ENCRYPT=false
SESSION_PATH=/
SESSION_DOMAIN=null
SESSION_SECURE_COOKIE=true
CACHE_STORE=file
QUEUE_CONNECTION=sync
FILESYSTEM_DISK=local
BROADCAST_CONNECTION=log
MAIL_MAILER=log

# Isi "cloudflare" bila domain lewat Cloudflare. Kosongkan bila tidak. Jangan isi "*".
TRUSTED_PROXIES=
```

Penjelasan singkat:

| Variabel | Catatan |
|---|---|
| `APP_ENV=production`, `APP_DEBUG=false` | Wajib. Dengan `APP_DEBUG=true`, pesan error membocorkan path dan konfigurasi. Di produksi, lazy loading tidak dicegah (hanya aktif saat pengembangan). |
| `APP_KEY` | Dibuat sekali oleh `php artisan key:generate` (bagian 7). **Jangan diganti** setelah go-live, karena semua sesi login akan putus. |
| `APP_URL` | Harus `https://`. Dengan `APP_ENV=production` dan `APP_URL` https, semua URL yang dibuat aplikasi otomatis https (`URL::forceScheme`). |
| `DB_HOST=localhost` | Di cPanel, user MySQL diberi akses untuk `localhost` (socket). |
| `MEDIA_ROOT` | Path **absolut**. Lokasi document root subdomain media terlihat di cPanel → **Domains**. Folder harus bisa ditulis. |
| `SESSION_SECURE_COOKIE=true` | Cookie sesi hanya dikirim lewat HTTPS. Bila dikosongkan, aplikasi tetap menyalakannya otomatis saat `APP_URL` https. |
| `CACHE_STORE`, `SESSION_DRIVER` | Harus `file`. Default aplikasi juga `file`, karena database legacy tidak punya tabel `cache`/`sessions` dan skemanya tidak boleh diubah. |
| `LOG_STACK=daily` | Satu file log per hari di `storage/logs`, otomatis dihapus setelah `LOG_DAILY_DAYS` hari. |
| `TRUSTED_PROXIES` | `cloudflare` = percayai rentang IP Cloudflare (`config/trustedproxy.php`). Tanpa ini, di belakang Cloudflare semua pengunjung terlihat ber-IP Cloudflare: batas percobaan login berlaku bersama untuk semua orang, log login & statistik pengunjung salah, dan HTTPS tidak terdeteksi. Dari proxy hanya `X-Forwarded-For` dan `X-Forwarded-Proto` yang dipercaya. Boleh ditambah IP lain, dipisah koma (`cloudflare,127.0.0.1`). **Jangan `*`** selama server asal bisa diakses langsung. |

Setiap kali `.env` diubah, jalankan ulang `$PHP artisan config:cache`, karena konfigurasi di-cache.

### 5.2 User database

cPanel → **MySQL Databases**:

1. **Add New User** untuk aplikasi web (mis. `CPUSER_webapp`) dengan password acak yang kuat.
   **Add User To Database** → `pngs_webpn` → hak **SELECT, INSERT, UPDATE, DELETE** saja. Tidak perlu CREATE/ALTER/DROP.
2. **Add New User** untuk SIPP read-only (mis. `CPUSER_sippread`). **Add User To Database** → database SIPP → hak
   **SELECT** saja. Aplikasi hanya membaca tabel `jadwalsidangweb` dan `dataumumweb`.

---

## 6. Document root: `public_html`, `index.php`, dan `.htaccess`

Domain utama di cPanel memakai `public_html` sebagai document root, dan document root itu umumnya tidak bisa
dipindah dari cPanel. Karena itu, kode tetap di `~/pngs-web`, dan **isi** `pngs-web/public/` disalin ke `public_html`.

> Alternatif bila punya akses WHM/root, atau situs dipasang sebagai addon domain/subdomain: arahkan document root
> langsung ke `/home2/CPUSER/pngs-web/public`. Dengan cara ini tidak perlu menyalin apa pun, dan `public/index.php`
> bawaan dipakai apa adanya. Bagian 6.2–6.3 bisa dilewati.

### 6.1 Pindahkan file situs lama (jangan dihapus)

Buat folder `~/situs-lama-YYYYMMDD/`, lalu **pindahkan** (Move) file situs lama dari akar `public_html` ke sana. Menurut
backup Maret 2026, yang dipindah: `index.php`, `.htaccess`, `assets/`, `images_maintenance/`, `favicon.ico`,
`robots.txt`, `error_log`, `.DS_Store`.

**Jangan pindahkan:** `.well-known/`, `cgi-bin/`, `logs/`, `sipp/`, `jdih/`, `kgb/`, `peradilan/`, `email/`, `hotspot/`,
`AMPUH_PNGns_2024/`, `Aplikasi SIPP WEB/`, serta folder lain yang merupakan document root subdomain. Bila ragu, cek
cPanel → **Domains** (kolom Document Root).

Konten database tidak merujuk `/assets/app` maupun `/assets/global` milik situs lama, jadi folder `assets/` lama aman
dipindah.

### 6.2 Salin aset publik

Salin **isi** `~/pngs-web/public/` ke `~/public_html/`, **kecuali `index.php`**: `.htaccess`, `favicon.png`, `robots.txt`,
`build/`, `assets/`, `brand/`.

```bash
cd ~
cp -a pngs-web/public/{.htaccess,favicon.png,robots.txt,build,assets,brand} public_html/
```

Opsional bila server mengizinkan symlink milik user yang sama (`SymLinksIfOwnerMatch`, umumnya aktif di cPanel):
`build`, `assets`, dan `brand` boleh dibuat sebagai symlink (`ln -s ../pngs-web/public/build public_html/build`, dst.),
sehingga update berikutnya tidak perlu menyalin ulang.

### 6.3 `public_html/index.php`

Buat `public_html/index.php` dengan isi berikut. Ini `public/index.php` bawaan Laravel dengan path yang diarahkan ke
`../pngs-web`, ditambah `usePublicPath` agar Laravel membaca `build/manifest.json` dari `public_html`.

```php
<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Lokasi kode aplikasi di luar public_html. Sesuaikan bila nama foldernya berbeda.
$appPath = dirname(__DIR__).'/pngs-web';

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = $appPath.'/storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
require $appPath.'/vendor/autoload.php';

// Bootstrap Laravel and handle the request...
/** @var Application $app */
$app = require_once $appPath.'/bootstrap/app.php';

// Aset publik (build/, assets/, brand/) disajikan dari folder ini (public_html).
$app->usePublicPath(__DIR__);

$app->handleRequest(Request::capture());
```

### 6.4 `.htaccess`

Pakai `.htaccess` bawaan Laravel yang sudah ikut tersalin di 6.2:

```apache
<IfModule mod_rewrite.c>
    <IfModule mod_negotiation.c>
        Options -MultiViews -Indexes
    </IfModule>

    RewriteEngine On

    # Handle Authorization Header
    RewriteCond %{HTTP:Authorization} .
    RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]

    # Handle X-XSRF-Token Header
    RewriteCond %{HTTP:x-xsrf-token} .
    RewriteRule .* - [E=HTTP_X_XSRF_TOKEN:%{HTTP:X-XSRF-Token}]

    # Redirect Trailing Slashes If Not A Folder...
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_URI} (.+)/$
    RewriteRule ^ %1 [L,R=301]

    # Send Requests To Front Controller...
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.php [L]
</IfModule>
```

Catatan:

- Folder dan file yang benar-benar ada di `public_html` (`sipp/`, `hotspot/`, `build/`, dst.) tetap dilayani langsung
  oleh Apache karena kondisi `!-d` dan `!-f`. Hanya alamat lain yang diteruskan ke Laravel.
- **Paksa HTTPS (opsional, disarankan bila Cloudflare tidak menyalakan "Always Use HTTPS").** Letakkan tepat di bawah
  `RewriteEngine On`. Pengecekan `X-Forwarded-Proto` mencegah redirect berputar di belakang Cloudflare:

  ```apache
      RewriteCond %{HTTPS} !=on
      RewriteCond %{HTTP:X-Forwarded-Proto} !=https
      RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  ```

- **Satu domain kanonis (opsional).** Contoh bila `APP_URL` tanpa www. Letakkan juga di bawah `RewriteEngine On`:

  ```apache
      RewriteCond %{HTTP_HOST} ^www\.pn-gunungsugih\.go\.id$ [NC]
      RewriteRule ^ https://pn-gunungsugih.go.id%{REQUEST_URI} [L,R=301]
  ```

- Setelah `.htaccess` diganti, **Apply ulang PHP 8.2 di MultiPHP Manager** (bagian 2.1 langkah 4), lalu pastikan blok
  `# php -- BEGIN cPanel-generated handler` ada di bawah file.

---

## 7. Perintah artisan di server

Lewat cPanel → **Terminal** (atau SSH):

```bash
cd ~/pngs-web
PHP=/opt/cpanel/ea-php82/root/usr/bin/php

$PHP artisan key:generate      # HANYA deploy pertama (APP_KEY masih kosong). Jangan pakai --force.
$PHP artisan config:cache
$PHP artisan route:cache
$PHP artisan view:cache
$PHP artisan about             # Environment: production, Debug Mode: OFF, URL https, Config/Routes/Views: CACHED
```

- Cek koneksi database utama & SIPP:

  ```bash
  $PHP artisan tinker --execute="dump(App\Models\Post::query()->count(), DB::connection('sipp')->table('jadwalsidangweb')->count());"
  ```

- Untuk membatalkan cache (mis. saat mencari masalah): `$PHP artisan optimize:clear`, lalu cache ulang.
- **Jangan dijalankan:** `migrate` (dalam bentuk apa pun), `db:seed`, `key:generate --force`, `storage:link` (tidak
  diperlukan, karena file publik ada di subdomain media).
- **Bila Composer dijalankan di server** (bukan memakai `vendor/` dari ZIP): butuh extension `zip` dan akses jaringan.

  ```bash
  $PHP /opt/cpanel/composer/bin/composer install --no-dev --optimize-autoloader --no-interaction
  ```

- **Tanpa Terminal/SSH:** minta penyedia hosting mengaktifkan fitur Terminal. Bisa juga membuat **Cron Job** sekali
  jalan (cPanel → Cron Jobs, jadwal beberapa menit ke depan) dengan perintah berikut. Untuk deploy pertama, tambahkan
  `artisan key:generate &&` sebelum `config:cache`. Hapus cron itu setelah berhasil, dan cek hasilnya di
  `storage/logs/artisan-cron.txt`.

  ```bash
  cd ~/pngs-web && { P=/opt/cpanel/ea-php82/root/usr/bin/php; $P artisan config:cache && $P artisan route:cache && $P artisan view:cache; } > storage/logs/artisan-cron.txt 2>&1
  ```

---

## 8. Hotspot, SIPP, dan subdomain lain

### 8.1 Hotspot (`/hotspot`)

URL `https://www.pn-gunungsugih.go.id/hotspot/` harus tetap hidup, karena `hotspot/index.php` mengalihkan langsung ke
`www.pn-gunungsugih.go.id/hotspot/index2.php`.

- **Bila folder `public_html/hotspot/` di server dipertahankan:** tidak perlu apa-apa. Folder fisik tetap dilayani
  Apache (aturan `!-d`/`!-f`). Tetap hapus `ratio2/` dan `hotspot.zip` (bagian 1.3).
- **Bila memakai versi yang sudah dirapikan di repo** (`hotspot.pn-gunungsugih.go.id/`, tanpa `ratio2`; asetnya masih
  memuat gambar pengadilan lain, jadi tinjau dulu): unggah ke `~/hotspot.pn-gunungsugih.go.id/` (di luar
  `public_html`), pindahkan `public_html/hotspot/` lama ke `~/situs-lama-YYYYMMDD/`, lalu pilih salah satu:
  - **Alias Apache (butuh WHM/root).** Buat file include vhost, untuk HTTPS dan HTTP:

    ```apache
    # /etc/apache2/conf.d/userdata/ssl/2_4/CPUSER/pn-gunungsugih.go.id/hotspot.conf
    # /etc/apache2/conf.d/userdata/std/2_4/CPUSER/pn-gunungsugih.go.id/hotspot.conf
    Alias /hotspot /home2/CPUSER/hotspot.pn-gunungsugih.go.id
    <Directory "/home2/CPUSER/hotspot.pn-gunungsugih.go.id">
        Options -Indexes
        AllowOverride All
        Require all granted
    </Directory>
    ```

    Lalu `/scripts/rebuildhttpdconf && /scripts/restartsrv_httpd`.
  - **Tanpa root:** buat symlink `ln -s ~/hotspot.pn-gunungsugih.go.id ~/public_html/hotspot` (butuh `SymLinksIfOwnerMatch`).
- Hotspot ikut versi PHP domain utama (8.2). Uji `/hotspot/` dan `/hotspot/index2.php` setelah deploy.

### 8.2 SIPP

- SIPP (`sipp.pn-gunungsugih.go.id`, folder `public_html/sipp`, `ea-php56`) **tetap aplikasi terpisah**. Jangan
  mengubah versi PHP-nya, dan jangan menimpanya dengan folder `sipp.pn-gunungsugih.go.id/` dari repo (itu salinan dev
  lokal yang sudah ditambal; versi produksi asli hanya ada di backup hosting).
- Aplikasi web hanya **membaca** `jadwalsidangweb` dan `dataumumweb` lewat `SIPP_DB_*` dengan user SELECT-only
  (bagian 5.2). Bila SIPP tidak bisa diakses, beranda dan `/jadwal-sidang` menampilkan tautan ke SIPP, bukan error.

### 8.3 Subdomain lain & CMS lama

- `jdih.`, `kgb.`, `peradilan.`, `email.`, `AMPUH_PNGns_2024/` tidak diubah. Uji setelah PHP domain utama diganti.
- **CMS lama (SuperCMS CI3 dan admin situs lama)** sebaiknya dinonaktifkan setelah go-live, agar hanya ada satu panel
  admin (`/admin`). Akun yang sudah login di panel baru otomatis memakai hash bcrypt, sehingga tidak bisa lagi login di
  CMS lama.

---

## 9. Uji asap setelah deploy

Lakukan dari browser (jendela penyamaran) dan, bila ada, `curl` di komputer sendiri.

**Website publik**

- [ ] `https://pn-gunungsugih.go.id/up` → 200.
- [ ] Beranda tampil lengkap: CSS/JS termuat (DevTools → Network, tidak ada 404 di `/build/assets/…`), slide, berita,
      pengumuman, foto dari `https://media.pn-gunungsugih.go.id/uploads/…`, dan feed RSS. Konsol bebas error, selain 404
      file media yang memang hilang.
- [ ] `http://…` dialihkan ke `https://…` (bila redirect dipasang atau Cloudflare "Always Use HTTPS" aktif).
- [ ] Menu: Berita, Pengumuman, satu Halaman, Pegawai, Galeri, Video, FAQ, Zona Integritas, Hubungi Kami.
- [ ] Pencarian (mis. kata "sidang") dan `/jadwal-sidang` (pilih tanggal; data dari SIPP muncul atau tampil tautan SIPP).
- [ ] URL lama: `/beranda` → 301 ke `/`, `/login` → `/admin/login`, satu tautan berita lama `/?post=…` atau
      `/berita/detail/…/<md5>` → 301 ke URL baru.
- [ ] Alamat tidak dikenal (mis. `/halaman-uji-404`) → halaman 404 berbahasa Indonesia, bukan halaman error Laravel.

**Panel admin**

- [ ] `/admin/login` → login dengan akun admin, dashboard tampil.
- [ ] Buka daftar Berita, lalu modal **Lihat data**.
- [ ] Buat berita **draf** uji dengan gambar → file baru muncul di `media…/uploads/terkini/` dan gambarnya tampil →
      hapus berita uji lewat dialog konfirmasi. (File gambar sengaja tidak dihapus aplikasi; hapus manual bila perlu.)
- [ ] Log aktivitas/riwayat login mencatat **IP asli** Anda, bukan IP Cloudflare (bila memakai Cloudflare).
- [ ] DevTools → Application → Cookies: cookie sesi `pn-gunung-sugih-session` bertanda **Secure** dan **HttpOnly**.
- [ ] Logout.

**Keamanan**

- [ ] `https://pn-gunungsugih.go.id/.env` → 404 (kode & `.env` ada di luar `public_html`).
- [ ] `https://media.pn-gunungsugih.go.id/` dan `/uploads/` tidak menampilkan daftar file (403/404).
- [ ] `https://pn-gunungsugih.go.id/.well-known.zip`, `/hotspot.zip`, `/sipp/dbtunnelingpnsgh1+.php` → 404.
- [ ] Halaman error tidak menampilkan stack trace (`APP_DEBUG=false`).

**Aplikasi lain & log**

- [ ] SIPP, jdih, kgb, peradilan, `/hotspot/`, dan `/AMPUH_PNGns_2024/` masih berjalan.
- [ ] `~/pngs-web/storage/logs/laravel-YYYY-MM-DD.log` tidak berisi error baru. Periksa lagi beberapa jam kemudian.
- [ ] Waktu muat beranda wajar. Bila ada permintaan yang lambat, lihat bagian 12.

---

## 10. Rencana rollback ke situs lama

Lakukan rollback bila ada kesalahan fatal yang tidak bisa diperbaiki dalam ±30 menit. Prosesnya sekitar 5 menit, dan
database tidak perlu dipulihkan karena skemanya tidak diubah.

1. Pindahkan file aplikasi baru dari `public_html` ke `~/rollback-YYYYMMDD/`: `index.php`, `.htaccess`, `build/`,
   `assets/`, `brand/`, `favicon.png`, `robots.txt`.
2. Kembalikan file situs lama dari `~/situs-lama-YYYYMMDD/` ke `public_html`: `index.php`, `.htaccess`, `assets/`,
   `images_maintenance/`, `favicon.ico`, `robots.txt`. Kembalikan juga `hotspot/` bila sempat dipindah.
3. cPanel → **MultiPHP Manager**: kembalikan `pn-gunungsugih.go.id` ke versi semula (`ea-php81`). Pastikan blok handler
   di `.htaccess` lama menyebut versi yang sama.
4. Bila memakai Cloudflare: **Caching → Purge Everything**.
5. Uji situs lama, SIPP, dan subdomain lain.
6. Biarkan `~/pngs-web` (beserta `storage/logs`) untuk dianalisis. Hapus hanya setelah masalahnya dipahami.

Dampak data:

- Konten yang dibuat lewat panel baru tersimpan di tabel yang sama, jadi tetap tampil di situs lama. File unggahan juga
  ada di folder media yang sama.
- Admin yang sudah login di panel baru punya hash password bcrypt dan **tidak bisa login di CMS lama**. Password mereka
  perlu diatur ulang oleh admin TI lewat phpMyAdmin sesuai format CMS lama.
- Rollback tidak mengembalikan kredensial yang sudah dirotasi (bagian 1.4), dan memang tidak perlu.

---

## 11. Rilis berikutnya (update)

1. Lokal: `bash scripts/build-deploy-zip.sh` → unggah ZIP ke Home Directory → cek SHA-256 → ekstrak, lalu ganti nama
   folder hasilnya menjadi `~/pngs-web-baru/`.
2. `cp ~/pngs-web/.env ~/pngs-web-baru/.env`, lalu atur izin seperti bagian 4.
3. (Opsional, untuk perubahan besar) tampilkan halaman perawatan: `cd ~/pngs-web && $PHP artisan down`.
4. Salin aset baru **tanpa menghapus yang lama**: `cp -a ~/pngs-web-baru/public/build/. ~/public_html/build/` (dan
   `assets/`, `brand/` bila berubah). Nama file build memakai hash, jadi file lama dan baru bisa berdampingan; hanya
   `manifest.json` yang tertimpa. Langkah ini tidak perlu bila memakai symlink.
5. Tukar folder: `mv ~/pngs-web ~/pngs-web-sebelumnya && mv ~/pngs-web-baru ~/pngs-web`. Folder baru tidak dalam
   mode perawatan, jadi situs langsung memakai versi baru.
6. Cache **setelah** folder ditukar, karena `config:cache` menyimpan path absolut:
   `cd ~/pngs-web && $PHP artisan config:cache && $PHP artisan route:cache && $PHP artisan view:cache`.
7. Uji asap singkat (bagian 9). Sesi lama ikut tertinggal di folder sebelumnya, jadi admin perlu login ulang.
8. Rollback rilis: `mv ~/pngs-web ~/pngs-web-gagal && mv ~/pngs-web-sebelumnya ~/pngs-web`, salin ulang
   `~/pngs-web/public/build/.` ke `public_html/build/`, hapus `~/pngs-web/storage/framework/down` bila ada, lalu
   `$PHP artisan config:cache`.
9. Sesekali bersihkan `public_html/build`: hapus foldernya, lalu salin ulang dari `~/pngs-web/public/build`.

---

## 12. Risiko & catatan yang diketahui

- **Statistik pengunjung.** Tabel legacy `visitors` bermesin MyISAM, berisi ±590 ribu baris, dan tidak punya indeks
  `(tanggal, ip)`. Kode sudah membatasi query lewat primary key, mencatat sekali per IP per hari, dan berjalan setelah
  respons dikirim. Meski begitu, pantau waktu respons setelah go-live. Di CloudLinux, permintaan yang lama menghabiskan
  *Entry Processes* dan bisa memicu error 508. Bila lambat, solusi terbaik adalah menambah indeks. Itu perubahan skema,
  jadi **butuh persetujuan** terlebih dulu.
- **Tabel MyISAM** (`pegawai`, `kategori_pegawai`, `visitors`, `tb_statistik`) tidak mendukung transaksi. Penyimpanan
  ganda yang gagal di tengah jalan tidak otomatis dibatalkan.
- **Charset legacy** (latin1/utf8mb3). Emoji dan huruf non-Latin sudah ditangani aplikasi (`LegacyText`,
  `LegacyCharset`). Jangan mengubah collation tabel di server.
- **File media yang hilang** (bagian 1.2) tampil sebagai gambar rusak sampai dipulihkan.
- **Daftar IP Cloudflare** di `config/trustedproxy.php` ditulis tangan. Cocokkan dengan <https://www.cloudflare.com/ips/>
  sebelum go-live dan bila Cloudflare mengumumkan perubahan. Setelah mengubahnya, jalankan `config:cache`.
- **Cache website** (menu, beranda, dst.) dikosongkan otomatis saat konten disimpan dari panel admin. Bila ada perubahan
  langsung di database (phpMyAdmin), jalankan `$PHP artisan cache:clear`.
- **Branding:** beberapa konten database masih menyebut atau menautkan pengadilan lain. Tinjau lewat panel admin dan
  jangan dihapus otomatis.
