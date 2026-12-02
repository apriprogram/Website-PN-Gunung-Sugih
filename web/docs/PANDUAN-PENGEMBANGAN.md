# Panduan Pengembangan — Website & Panel Admin PN Gunung Sugih

Aplikasi `web/` = **Laravel 12 (PHP 8.2) + Inertia 2 + React 19 + TypeScript + Tailwind 4**.
Satu aplikasi melayani website publik dan **satu-satunya** panel admin (`/admin`).
Database: tabel legacy `pngs_webpn` dipakai apa adanya — **tanpa migrasi, tanpa ubah skema**.

## Menjalankan

```bash
cd web
php artisan serve --port=8000      # PHP XAMPP 8.2 (C:\xampp\php\php.exe)
npm run dev                        # atau: npm run build
php artisan test                   # memakai DB pngs_webpn_test (struktur saja, data di-rollback)
npx tsc --noEmit
```
Server media (foto/dokumen): `php -S localhost:8082 -t media.pn-gunungsugih.go.id`. Login uji lokal: lihat seed/test atau minta pemilik proyek.

## Struktur

| Lapisan | Lokasi |
|---|---|
| Model tabel legacy | `app/Models` (Post=tb_post, Page=tb_pages, PageFile=tb_files, Employee=pegawai, EmployeeCategory=kategori_pegawai, Slide=slideshow, Album=group, GalleryItem=tb_media, Video=video, Faq=faq, NavigationMenu=menu_navigasi, SocialMedia=sosial_media, ContactService=call_service, IntegrityZone=zona_integritas, User=tb_users, ActivityRecord, LoginRecord, Visitor) |
| Kode/enum | `app/Enums` (PostCategory, PublishStatus, RoleModelType, FaqCategory, AlbumPosition, AlbumEffect, VideoStatus) — pakai `::options()` untuk select |
| Helper | `app/Support` (MediaUrl, ContentHtml, MenuUrl, YouTube, LegacyPassword) |
| Service | `app/Services` (MediaStorage, ActivityLogger, SlugGenerator, VisitorTracker) |
| Validasi | `app/Http/Requests/Admin/{Content,Media,System}/…Request.php` |
| Bentuk JSON | `app/Http/Resources/Admin/…Resource.php`, `app/Http/Resources/Site/…` |
| Controller | `app/Http/Controllers/Admin/{Content,Media,System}`, `app/Http/Controllers/Site` |
| Rute | `routes/admin/{content,media,system}.php`, `routes/public.php` (kontrak — nama rute sudah final) |
| Halaman React | `resources/js/pages/admin/{content,media,system}/<modul>/{index,form}.tsx`, `resources/js/pages/site/*` |
| Komponen | `resources/js/components/ui/*` (kit bersama), `components/admin/*`, `components/site/*` |

## Pembagian kerja paralel (kepemilikan file)

Jangan mengubah file milik kelompok lain atau file fondasi. Kalau butuh perubahan di file fondasi
(kit UI, layout, model, service, `HandleInertiaRequests`, `app.css`), **catat di laporan akhir** — jangan edit.

| Kelompok | Boleh membuat/mengubah |
|---|---|
| **Konten** | `Controllers/Admin/Content/*`, `Requests/Admin/Content/*`, `Resources/Admin/{Post,Announcement,Page,PageFile}*`, `pages/admin/content/**`, `components/admin/content/**`, `tests/Feature/Admin/Content/**`, `routes/admin/content.php` |
| **Media** | `Controllers/Admin/Media/*` (Video sudah jadi = contoh), `Requests/Admin/Media/*`, `Resources/Admin/{Employee,EmployeeCategory,Slide,Album,GalleryItem}*`, `pages/admin/media/**`, `components/admin/media/**`, `tests/Feature/Admin/Media/**`, `routes/admin/media.php` |
| **Sistem** | `Controllers/Admin/System/*`, `Requests/Admin/System/*`, `Resources/Admin/{Faq,NavigationMenu,ContactService,IntegrityZone,User,Activity}*`, `pages/admin/system/**`, `components/admin/system/**`, `tests/Feature/Admin/System/**`, `routes/admin/system.php` |
| **Website** | `Controllers/Site/*`, `Resources/Site/*`, `Http/Middleware/ShareSiteData.php` (baru, opsional), `pages/site/**`, `components/site/**`, `layouts/site-layout.tsx`, `resources/css/site.css` (baru), `tests/Feature/Site/**`, `routes/public.php` |

## Pola CRUD admin (ikuti modul contoh **Video**)

Referensi lengkap: `Controllers/Admin/Media/VideoController.php`, `Requests/Admin/Media/VideoRequest.php`,
`Resources/Admin/VideoResource.php`, `pages/admin/media/videos/{index,form}.tsx`, `tests/Feature/Admin/Media/VideoTest.php`.

- **index**: filter dari query (`q`, kategori, status) dengan `->when()`, eager load relasi (`with()`), pilih kolom yang
  perlu, `->paginate(n)->withQueryString()`, kirim lewat `XResource::collection()` (frontend menerima `Paginated<T>`
  = `{data, meta, links}`). Hitungan per tab (counts) untuk `Segmented`.
- **show**: kembalikan `XResource::make($model)` (JSON) — dipakai modal **"Lihat data"** (`useJsonResource`).
  "Lihat" TIDAK boleh membuka halaman edit.
- **create/edit**: satu halaman `form.tsx` (`model === null` = tambah). Edit menerima `XResource::make($m)->resolve()`.
- **store/update**: `FormRequest` (rules + `attributes()` berbahasa Indonesia), controller tipis; logika lebih dari
  ±15 baris (upload, slug, sinkron lampiran) pindahkan ke service `app/Services/<Modul>Service.php` milik kelompok.
  Pakai `DB::transaction()` bila menulis >1 tabel. Lalu `ActivityLogger::log('<model_name>', $id, '<aksi>: <judul>')`
  dan `to_route('admin.x.index')->with('success', '… berhasil …')`.
- **destroy**: hapus baris, log, `back()->with('success', …)`. Tombol hapus WAJIB lewat `useDeleteConfirm()`.
- **toggle status** (bila ada rute `*.status`): PATCH, balik status 0/1, `back()`.
- **Upload**: `MediaStorage::store($file, '<folder>')` → simpan **nama file saja** di kolom. File lama tidak dihapus
  (arsip). Form dengan file: `form.post(url, { forceFormData: true })`; untuk update kirim `_method: 'put'` di data
  dan tetap `form.post(...)` (PHP tidak membaca multipart pada PUT).
- **HTML konten**: simpan apa adanya dari `RichTextEditor`; tampilkan selalu lewat `<HtmlContent>` (DOMPurify).
  Saat mengirim HTML lama ke frontend publik, lewatkan `ContentHtml::normalize()` agar tautan lama tetap jalan.
- Otorisasi: semua rute admin sudah di balik middleware `auth`; Request `authorize()` cukup `$this->user() !== null`.
- Query: jangan concatenation SQL; selalu Query Builder/Eloquent. Hindari N+1.
- Tanggal ke frontend: ISO 8601 (`->toIso8601String()`), format di frontend dengan `lib/format.ts`.

## Data legacy (arti kode)

- `tb_post.kategori`: 1 Artikel, 2 Berita (scope `news()`), 4 Denda Tilang, 5 Lelang Barang dan Jasa,
  6 Panggilan pihak tidak diketahui alamatnya, 7 Penerimaan Pegawai, 8 Pengumuman Lainnya, 9 Panggilan Sidang Umum,
  10 Serta Merta, 11 Keputusan (scope `announcements()`, termasuk NULL). `status`: 0 draf, 1 terbit.
  `title_slug` unik via `SlugGenerator`. Gambar berita → `uploads/terkini`; lampiran pengumuman (pdf/zip/rar/jpg/png)
  → `uploads/publikasi`, keduanya di kolom `image`. `date_post` = tanggal tayang, `last_update` = waktu ubah, `author` = id user.
- `tb_pages`: `judul`, `deskripsi` (HTML), `status` 0/1, `hits`. Lampiran di `tb_files` (`id_pages`, `nm_files`,
  `date_upload`) → `uploads/dokumen` (izinkan pdf, doc(x), xls(x), ppt(x), zip, rar, jpg, png; maks 20 MB).
- `pegawai`: `kategori_pegawai` → `kategori_pegawai.id`; `rolemodel` 0/1 Role Model/2 Agen Perubahan; `sort` urutan;
  foto `img` → `uploads/pegawai`. `deskripsi`, `visimisi` teks.
- `slideshow`: `judul`, `desc`, `button` (teks/tautan tombol), `sort`, gambar → `uploads/slideshow`.
- `group` (album): `nama`, `status` 1 tampil/0, `position` ('0', home_1, sidebar, popup, survey), `effect`, `sort`.
  `tb_media` (foto): `group` = id album, `title`, `image` → `uploads/galeri`, `description`, `link`, `date_upload`, `author`.
- `video`: `source` = ID YouTube, `status` Show/Hide, `date`, `hit`.
- `faq`: `kategori` enum umum/pidana/perdata/persidangan, `jawaban` HTML, `created_by`, timestamps.
- `menu_navigasi`: pohon `parent_id` (0 = menu utama), `menu_name`, `menu_slug`, `menu_data` = id halaman (0 = tidak ada),
  `menu_external_link` (boleh berisi `{url}` = domain sendiri), `new_tab` 0/1, `menu_status` 1 aktif/0.
  URL publik dihitung `App\Support\MenuUrl::resolve()`.
- `sosial_media`: satu baris id=1 (facebook, instagram, youtube, twitter). Nilai "#" = kosong.
- `call_service`: `name`, `desc`, `phone`, `date_post`, `last_update`.
- `zona_integritas`: 8 area (`nama_kategori`, `deskripsi` HTML) — hanya ubah, tanpa tambah/hapus.
- `tb_users`: `username`, `email`, `password` (bcrypt; hash SHA-1 lama di-upgrade otomatis saat login),
  `full_name`, `privillage` (selalu 1), `status` 1 aktif/0, `foto` → `uploads/users`, `last_login`.
- `activity_records`: tulis lewat `ActivityLogger`. `login_record`: ditulis saat login.

## Desain (gaya BISA-PNS "Calm Workspace" + warna brand hero)

- Warna hanya lewat token di `resources/css/app.css`: `bg-ink` (latar gelap #120100), `bg-primary`/`text-primary`
  (merah pengadilan #9a2109), `bg-gold`/`text-gold` (aksen emas), `bg-canvas` (latar halaman), `bg-surface`,
  `bg-surface-muted`, `ring-line`, `text-fg`, `text-muted`, `text-subtle`, `success|warning|danger|info(-soft)`.
  **Tidak ada hex/px mentah** di komponen (kecuali 1px border).
- **Shadow minimal**: permukaan biasa memakai `card` (ring tipis). `shadow-float` hanya untuk modal/dropdown/toast.
- Radius: kartu `rounded-card` (20px), modal `rounded-panel` (24px), kontrol `rounded-control` (12px), tombol pill.
- Font: Inter (`font-sans`) untuk UI; judul halaman/section `font-display` (Poppins).
- Komponen wajib dipakai dari `components/ui`: Button, IconButton, Input/Select/Textarea, Field, Switch, Badge/PublishBadge,
  Card/CardHeader/CardBody, Modal, useDeleteConfirm, Dropdown, DataTable, DetailList, Pagination, Segmented, EmptyState,
  StatTile, Avatar, FileInput, RichTextEditor, HtmlContent, FlashToaster (sudah di layout).
- Halaman admin: `<AdminLayout title breadcrumbs>` + `<PageHeader title description actions>`; tombol utama `variant="dark"`.
- Mobile-first: cek 360/390px tanpa scroll horizontal; input 16px di HP (sudah di `controlClasses`); target sentuh ≥ 44px.
- Bahasa UI: Indonesia, ringkas, formal-ramah (instansi pemerintah). Branding hanya **Pengadilan Negeri Gunung Sugih**.

## Selesai berarti

1. `npx tsc --noEmit` bersih, `npm run build` sukses, `php -l` file PHP yang diubah bersih.
2. Test fitur kelompok lulus (`php artisan test --filter=<Kelompok>`), minimal: index, show JSON, store+validasi, update, destroy.
3. Dicek di browser (`http://localhost:8000`) di lebar HP & desktop, tanpa error console.
4. Laporan akhir: daftar file, rute yang diimplementasi, test yang dijalankan + hasil, hal yang belum/perlu perubahan fondasi.
