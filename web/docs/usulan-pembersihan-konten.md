# Usulan Pembersihan Konten yang Menyebut Pengadilan Lain

**Ringkasan:** 39 baris dianalisis, 55 perubahan disetujui verifikator.

Disusun otomatis (read-only) dan sudah diverifikasi ulang per baris. **Belum ada perubahan yang disimpan.**
Setiap perubahan berupa penggantian teks persis (find → replace) pada kolom yang disebut. Baris asli akan dibackup sebelum diterapkan.


## Tabel `faq`

### faq #1 — Apasaja syarat mengajukan Gugatan Perceraian? (tampil di website)

FAQ #1 (tampil): disetujui 1 penggantian di kolom jawaban, 'Pengadilan Negeri Tabanan' menjadi 'Pengadilan Negeri Gunung Sugih' (1 kemunculan, dicek pada byte mentah). Kolom pertanyaan dan kolom lain tidak menyebut pengadilan lain. Isi jawaban belum lengkap dan perlu dilengkapi admin.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| jawaban | ganti | Pengadilan Negeri Tabanan | Pengadilan Negeri Gunung Sugih |

**Perlu ditinjau admin:**
- Jawaban FAQ ini hanya berisi kalimat pembuka ('Syarat untuk mengajukan Gugatan di ...') tanpa daftar syarat gugatan perceraian. Admin konten perlu melengkapi daftar syarat sesuai ketentuan PN Gunung Sugih (tidak diisi otomatis karena tidak ada data terverifikasi).
- FAQ #1 (kategori perdata, tampil di website): jawaban hanya berisi kalimat pembuka 'Syarat untuk mengajukan Gugatan di ...' tanpa daftar syarat gugatan perceraian. Admin konten perlu melengkapi daftar syarat sesuai ketentuan PN Gunung Sugih. Daftar ini tidak diisi otomatis karena belum ada data terverifikasi.

<details><summary>Dipertahankan</summary>

- Kolom pertanyaan ('Apasaja syarat mengajukan Gugatan Perceraian?') tidak menyebut pengadilan lain, jadi tetap apa adanya.

</details>

### faq #4 — Dimanakah saya bisa memperoleh Jadwal Sidang PN Tabanan? (tampil di website)

FAQ #4 (tampil di situs, kategori persidangan): 6 edit disetujui. Teks 'Tabanan' tidak bersisa (case-insensitive) setelah simulasi. Semua sebutan PN/Pengadilan Negeri Tabanan, tautan SIPP, dan nomor WhatsApp diganti dengan data terverifikasi PN Gunung Sugih. Paragraf telepon kantor Tabanan (0361) 811004 beserta paragraf 'atau' sesudahnya dihapus. Tidak ada referensi ke pengadilan lain yang terlewat.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| pertanyaan | ganti | PN Tabanan | PN Gunung Sugih |
| jawaban | ganti | Pengadilan Negeri Tabanan | Pengadilan Negeri Gunung Sugih |
| jawaban | ganti | sipp.pn-tabanan.go.id | sipp.pn-gunungsugih.go.id |
| jawaban | ganti | PN TABANAN | PN GUNUNG SUGIH |
| jawaban | hapus | &lt;p>Anda bisa menghubungi nomer (0361) 811004 Pada hari kerja, lalu meminta informasi jadwal sidang dengan menyebutkan nomer perkara dengan jelas.&lt;/p>&lt;p>atau&lt;/p> | _(dihapus)_ |
| jawaban | ganti | 0878 6060 3663 | 0813-7912-2344 |

**Perlu ditinjau admin:**
- Opsional (tampilan): nomor WhatsApp dibungkus <span style="background-color: rgb(32, 33, 36); color: rgb(189, 193, 198); font-family: arial, sans-serif; font-size: 14px;">, sisa salinan dari hasil pencarian Google. Nomor akan tampil dalam kotak gelap dengan teks abu-abu. Admin konten boleh menghapus style ini lewat editor FAQ atau menjadikan nomor sebagai tautan wa.me/6281379122344.
- Mohon konfirmasi bahwa layanan informasi jadwal sidang memang dilayani lewat WhatsApp PTSP 0813-7912-2344 (paragraf telepon kantor Tabanan dihapus karena PN Gunung Sugih belum punya nomor telepon kantor yang terverifikasi).
- Opsional (tampilan): nomor WhatsApp masih dibungkus <span style="background-color: rgb(32, 33, 36); color: rgb(189, 193, 198); ..."> sisa salinan dari hasil pencarian Google, sehingga tampil sebagai kotak gelap dengan teks abu-abu. Admin konten dapat menghapus style tersebut lewat editor FAQ atau menjadikan nomor sebagai tautan https://wa.me/6281379122344.
- Mohon konfirmasi bahwa permintaan informasi jadwal sidang memang dilayani melalui WhatsApp PTSP 0813-7912-2344. Paragraf telepon kantor (0361) 811004 milik PN Tabanan dihapus karena belum ada nomor telepon kantor PN Gunung Sugih yang terverifikasi.

<details><summary>Dipertahankan</summary>

- The path /list_jadwal_sidang in the link is kept as is because it matches the verified PNGS SIPP jadwal sidang URL.
- Generic instructions ('Silahkan pilih tanggal sidang yang diinginkan...', 'dengan menyebutkan nomer perkara yang jelas') name no court and are kept.
- kategori 'persidangan' and the other non-text columns need no change.

</details>

### faq #5 — Jam Kerja Pengadilan Negeri Tabanan (tampil di website)

FAQ #5 (tampil di situs): kedua edit lolos verifikasi. 'Pengadilan Negeri Tabanan' muncul tepat 1 kali di pertanyaan dan 1 kali di jawaban, dan diganti menjadi 'Pengadilan Negeri Gunung Sugih'. Tidak ada rujukan pengadilan lain yang terlewat. Daftar jam kerja yang masih kosong perlu diisi admin.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| pertanyaan | ganti | Pengadilan Negeri Tabanan | Pengadilan Negeri Gunung Sugih |
| jawaban | ganti | Pengadilan Negeri Tabanan | Pengadilan Negeri Gunung Sugih |

**Perlu ditinjau admin:**
- Jawaban FAQ ini belum memuat jam kerja. Isinya hanya kalimat pengantar dan daftar kosong '<ul><li><br></li></ul>'. Admin konten perlu mengisi jam kerja pelayanan PN Gunung Sugih yang resmi (hari dan jam), atau menyembunyikan FAQ ini sampai datanya tersedia. Jam kerja tidak boleh dikarang.
- FAQ #5 tampil di website baru (FAQ page/home). Jawabannya hanya berisi kalimat pengantar dan daftar kosong '<ul><li><br></li></ul>', tanpa jam kerja. Admin konten perlu mengisi hari dan jam pelayanan resmi PN Gunung Sugih, atau menyembunyikan FAQ ini sampai datanya tersedia. Jangan mengarang jam kerja.

<details><summary>Dipertahankan</summary>

- kategori 'umum', created_by, created_at, updated_at: bukan teks konten dan tidak menyebut pengadilan lain.
- 'Kelas IB' pada jawaban: sesuai dengan kelas PN Gunung Sugih yang sudah terverifikasi, jadi tetap.

</details>

### faq #6 — Dimanakah lokasi Pengadilan Negeri Tabanan? (tampil di website)

FAQ #6 (lokasi pengadilan, ditampilkan di website): ketiga edit disetujui. "Pengadilan Negeri Tabanan" diganti menjadi "Pengadilan Negeri Gunung Sugih" di pertanyaan (1x) dan jawaban (1x). Alamat "Jl. Pahlawan No.6 Kota Tabanan, Kecamatan Tabanan, Kabupaten Tabanan." diganti menjadi "Jl. Negara No. 100, Kec. Gunung Sugih, Kab. Lampung Tengah, Lampung." (1x). Keempat kemunculan "Tabanan" di jawaban sudah tercakup, dan tidak ada referensi pengadilan lain yang terlewat.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| pertanyaan | ganti | Pengadilan Negeri Tabanan | Pengadilan Negeri Gunung Sugih |
| jawaban | ganti | Pengadilan Negeri Tabanan | Pengadilan Negeri Gunung Sugih |
| jawaban | ganti | Jl. Pahlawan No.6 Kota Tabanan, Kecamatan Tabanan, Kabupaten Tabanan. | Jl. Negara No. 100, Kec. Gunung Sugih, Kab. Lampung Tengah, Lampung. |

### faq #7 — Adakah Nomer Telepon / Sosial Media Pengadilan Negeri Tabanan yang bisa dihubungi? (tampil di website)

FAQ #7 (ditampilkan): kedelapan edit lolos verifikasi. Masing-masing find muncul tepat 1 kali di nilai mentah (ASCII). Setelah simulasi, tidak tersisa 'Tabanan', '0361', atau 'Bali'. Tidak ada referensi pengadilan lain yang terlewat dan tidak ada edit yang ditolak.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| pertanyaan | ganti | Pengadilan Negeri Tabanan | Pengadilan Negeri Gunung Sugih |
| jawaban | hapus | &lt;p>Nomer Telepon :&lt;/p>&lt;ul>&lt;li>(0361) 811004&lt;/li>&lt;/ul> | _(dihapus)_ |
| jawaban | hapus | &lt;p>Nomer FAX :&lt;/p>&lt;ul>&lt;li>(0361)&lt;/li>&lt;/ul> | _(dihapus)_ |
| jawaban | ganti | &lt;li>0859&lt;/li> | &lt;li>0813-7912-2344&lt;/li> |
| jawaban | ganti | PN Tabanan | PN Gunung Sugih |
| jawaban | ganti | info (at) pn-tabanan.go.id | ptsp.gunungsugih@gmail.com |
| jawaban | ganti | @pntabanan | @pngunungsugih |
| jawaban | ganti | &lt;p>Facebook @PengadilanNegeriTabanan&lt;/p> | &lt;p>YouTube : @pngunungsugih145&lt;/p> |

**Perlu ditinjau admin:**
- Nomor telepon kantor dan fax dihapus karena milik PN Tabanan. Jika PN Gunung Sugih memiliki nomor telepon/fax kantor resmi, admin konten dapat menambahkannya secara manual.
- Akun Facebook PN Tabanan diganti dengan YouTube @pngunungsugih145. Jika PN Gunung Sugih memiliki halaman Facebook resmi, admin dapat menambahkannya.
- Opsional: admin dapat menambahkan nomor Layanan Pengaduan 0821-8136-1433 dan website https://www.pn-gunungsugih.go.id ke jawaban ini bila dianggap perlu.
- Hasil akhir jawaban setelah perubahan: <p>Chat melalui Whatsapp :</p><ul><li>0813-7912-2344</li></ul><p>Email Resmi PN Gunung Sugih :</p><ul><li>ptsp.gunungsugih@gmail.com</li></ul><p>INSTAGRAM : @pngunungsugih</p><p>YouTube : @pngunungsugih145</p>
- Nomor telepon dan fax kantor PN Tabanan (0361) dihapus. Jika PN Gunung Sugih memiliki nomor telepon/fax kantor resmi, admin konten dapat menambahkannya secara manual.
- Akun Facebook PN Tabanan diganti YouTube @pngunungsugih145. Jika PN Gunung Sugih memiliki halaman Facebook resmi, admin dapat menambahkannya.
- Opsional: admin dapat menambahkan Layanan Pengaduan 0821-8136-1433 dan website https://www.pn-gunungsugih.go.id ke jawaban FAQ ini.
- Hasil akhir jawaban (disimulasikan, tidak disimpan): <p>Chat melalui Whatsapp :</p><ul><li>0813-7912-2344</li></ul><p>Email Resmi PN Gunung Sugih :</p><ul><li>ptsp.gunungsugih@gmail.com</li></ul><p>INSTAGRAM : @pngunungsugih</p><p>YouTube : @pngunungsugih145</p>

### faq #9 — Apakah ada contoh Formulir Pengajuan Permohonan atau Gugatan? (tampil di website)

FAQ #9 (tampil): 1 edit disetujui. Di kolom jawaban, ganti 'https://pn-tabanan.go.id/' (1 kali) dengan 'https://www.pn-gunungsugih.go.id/'. Path md5 merujuk ke halaman PNGS id 102 (status=1) dan dialihkan oleh route legacy page/{key}. Tidak ada rujukan pengadilan lain yang terlewat. Konten halaman 102 sendiri perlu ditinjau manual.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| jawaban | ganti | https://pn-tabanan.go.id/ | https://www.pn-gunungsugih.go.id/ |

**Perlu ditinjau admin:**
- Ini di luar baris FAQ ini: halaman tujuan tb_pages id_pages=102 masih memuat gambar panduan dari media.pn-tabanan.go.id (<img src="https://media.pn-tabanan.go.id//public/images/pn_media_1-650cf91974e62.jpg">) dan nomor telepon (0725) 529858 yang belum terverifikasi sebagai milik PN Gunung Sugih. Admin konten perlu memeriksa baris tb_pages 102 secara terpisah.
- Sebelum menyimpan, pastikan halaman https://www.pn-gunungsugih.go.id/page/ec8956637a99787bd197eacd77acce5e benar-benar bisa dibuka di website produksi (halaman id 102 harus berstatus terbit).
- Halaman tujuan tb_pages id_pages=102 ('Contoh Surat Gugatan Perceraian & Permohonan Ganti Nama') perlu diperiksa terpisah. Menurut proposal, halaman itu masih memuat materi dan kontak pengadilan lain, yaitu gambar dari media.pn-tabanan.go.id dan nomor telepon (0725) 529858 yang belum terverifikasi. Kalau dibiarkan, tautan FAQ ini tetap membawa pengunjung ke konten pengadilan lain.
- Cache 'site:page-titles' menyimpan peta halaman (TTL CACHE_TTL). Pastikan halaman 102 sudah ada di cache produksi atau cache sudah dibersihkan, supaya /page/ec8956637a99787bd197eacd77acce5e tidak menghasilkan 404.

<details><summary>Dipertahankan</summary>

- Kolom pertanyaan, kategori ('umum'), dan teks pengantar di jawaban ('Ada. silahkan menelusuri link ini...') bersifat umum dan tidak menyebut pengadilan lain, jadi dibiarkan apa adanya.

</details>


## Tabel `tb_pages`

### tb_pages #2 — Visi dan Misi (tampil di website)

tb_pages#2 (Visi dan Misi, status=1, tampil di website) sudah diverifikasi ulang dari data mentah. Satu-satunya pengadilan lain yang disebut adalah 'Gianyar', 1 kali di deskripsi_seo, dan usulan menggantinya dengan 'Gunung Sugih' disetujui. Kolom deskripsi menyebut 'Pengadilan Negeri Gunung Sugih' 6 kali dan tidak menyebut pengadilan lain. Satu-satunya URL di dalamnya adalah gambar di media.pn-gunungsugih.go.id, milik PNGS sendiri. Kolom judul juga bersih. Tidak ada referensi yang terlewat. Catatan admin soal kemungkinan salah ketik 'Membersihkan' tetap valid, tetapi tidak berkaitan dengan identitas pengadilan lain.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi_seo | ganti | Gianyar | Gunung Sugih |

**Perlu ditinjau admin:**
- Bukan soal identitas pengadilan lain, tetapi perlu dicek admin: butir misi kedua tertulis 'Membersihkan Pelayanan Hukum yang Berkeadilan kepada Pencari Keadilan'. Kemungkinan ini salah ketik dari 'Memberikan Pelayanan Hukum...'. Cocokkan dengan dokumen visi-misi resmi sebelum diubah. Usulan ini tidak menyentuhnya.

<details><summary>Dipertahankan</summary>

- deskripsi: semua penyebutan nama pengadilan sudah 'Pengadilan Negeri Gunung Sugih' (judul visi, kalimat visi, judul misi, 3 butir misi). Tidak ada pengadilan lain di kolom ini.
- deskripsi: <img> di https://media.pn-gunungsugih.go.id//public/images/pn_media_6-698d9b2794e4d.jpg berasal dari server media milik PN Gunung Sugih sendiri, bukan pengadilan lain, jadi dibiarkan.
- judul 'Visi dan Misi' bersifat umum, tidak perlu diubah.

</details>

### tb_pages #4 — Sejarah Pengadilan (tampil di website)

tb_pages#4 'Sejarah Pengadilan' (status=1, tampil di website): usulan disetujui. Satu-satunya rujukan pengadilan lain yang salah adalah 'Gianyar' di deskripsi_seo (muncul 1x). Kata itu diganti menjadi 'Gunung Sugih'. Di kolom deskripsi, Menggala muncul 3x, Sukadana 2x, Blambangan Umpu 1x, dan Pengadilan Tinggi Tanjungkarang 1x. Semuanya fakta sejarah peresmian bersama atau rujukan ke pengadilan banding induk, jadi dipertahankan. Gambar dan tautan memakai media.pn-gunungsugih.go.id (aset PNGS sendiri). Kolom judul tidak memuat rujukan pengadilan lain. Tidak ada rujukan yang terlewat.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi_seo | ganti | Gianyar | Gunung Sugih |

<details><summary>Dipertahankan</summary>

- deskripsi: 'dipusatkan di Menggala, bersamaan dengan 3 Pengadilan Negeri lainnya yaitu Pengadilan Negeri Menggala, Pengadilan Negeri Sukadana dan Pengadilan Negeri Blambangan Umpu' - fakta sejarah peresmian bersama 6 Desember 2004, bukan klaim identitas PNGS (Menggala 3x, Sukadana 2x, Blambangan Umpu 1x total di kolom ini).
- deskripsi: 'belum seberuntung Pengadilan Negeri Sukadana dan Pengadilan Negeri Menggala' - perbandingan historis dengan pengadilan seangkatan, rujukan sah.
- deskripsi: 'Pengadilan Tinggi Tanjungkarang' - pengadilan tingkat banding induk PNGS, rujukan sah.
- deskripsi: gambar <img> di media.pn-gunungsugih.go.id - aset milik PNGS sendiri, tidak perlu diubah.

</details>

### tb_pages #6 — Struktur Organisasi (tampil di website)

tb_pages#6 'Struktur Organisasi' (status=1, tampil di website): disetujui 1 edit. Di kolom deskripsi_seo, 'Pengadilan Negeri Gianyar' diganti menjadi 'Pengadilan Negeri Gunung Sugih' (muncul 1 kali). Kolom deskripsi hanya berisi gambar dari domain media PNGS, dan judulnya umum. Tidak ada rujukan lain ke pengadilan lain yang terlewat. Isi gambar perlu dicek manual karena file tidak tersedia secara lokal.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi_seo | ganti | Pengadilan Negeri Gianyar | Pengadilan Negeri Gunung Sugih |

**Perlu ditinjau admin:**
- Isi gambar struktur organisasi (https://media.pn-gunungsugih.go.id//public/images/pn_media_6-69a161053b807.jpg) belum dapat diperiksa karena file tidak ada di salinan lokal (media.pn-gunungsugih.go.id/public/images/). Admin konten sebaiknya membuka gambar ini di server media dan memastikan bagan memang struktur organisasi PN Gunung Sugih, bukan bagan pengadilan lain. Gambar ini tidak diubah.

<details><summary>Dipertahankan</summary>

- deskripsi: gambar struktur organisasi berasal dari media.pn-gunungsugih.go.id (pn_media_6-69a161053b807.jpg) dengan alt "Gambar dari situs PN Gunung Sugih". Ini sudah milik PNGS, jadi tidak perlu diubah.
- judul "Struktur Organisasi" bersifat umum dan tidak menyebut pengadilan lain.

</details>

### tb_pages #21 — Delegasi (tampil di website)

tb_pages#21 'Delegasi' (status=1, tayang): edit disetujui, yaitu 1 swap 'Pengadilan Negeri Jakarta Selatan' menjadi 'Pengadilan Negeri Gunung Sugih' pada kolom deskripsi (1 kemunculan). Hasil cek ulang: judul dan deskripsi_seo bersih (deskripsi_seo kosong). 'Pengadilan Negeri lain' (2x) dan SEMA No. 6 Tahun 2014 dipertahankan karena keduanya sah. Kedua tautan SIPP sudah mengarah ke sipp.pn-gunungsugih.go.id. Catatan cek manual dari usulan (tautan Google Drive SE dan kode terenkripsi di tautan SIPP delegasi) tetap berlaku. Tidak ada rujukan pengadilan lain yang terlewat.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | ganti | Pengadilan Negeri Jakarta Selatan | Pengadilan Negeri Gunung Sugih |

**Perlu ditinjau admin:**
- Tautan Google Drive 'SE KEPATUHAN PENANGANAN DELEGASI' (drive.google.com/file/d/1-c-eDXYGvWPX7QKybN5dYkr_FcXy2nrP) kemungkinan ikut tersalin dari situs PN Jakarta Selatan. Mohon admin konten membuka tautan ini dan memastikan isinya surat edaran resmi yang masih bisa diakses. Bila file ini milik akun pengadilan lain, sebaiknya diganti dengan salinan yang disimpan di media PN Gunung Sugih.
- Dua tautan SIPP delegasi (list_delegasi/type/...) memakai kode terenkripsi yang mungkin ikut tersalin dari SIPP pengadilan lain. Mohon dicek di browser bahwa tautan tersebut benar menampilkan daftar Delegasi Masuk/Keluar di SIPP PN Gunung Sugih.

<details><summary>Dipertahankan</summary>

- 'Surat Edaran Mahkamah Agung RI Nomor 6 Tahun 2014' adalah aturan nasional, jadi dipertahankan.
- 'Pengadilan Negeri lain' (2x) adalah sebutan umum untuk pengadilan pengaju/penerima delegasi, bukan identitas pengadilan tertentu.
- Kedua tautan 'klik di sini' sudah mengarah ke https://sipp.pn-gunungsugih.go.id/list_delegasi/... (SIPP milik PN Gunung Sugih).
- 'Surat Edaran No. 5 Tahun 2019 Tentang Peningkatan Kepatuhan Penanganan Bantuan Panggilan/Pemberitahuan' adalah surat edaran yang berlaku nasional, bukan dokumen pengadilan lain.

</details>

### tb_pages #23 — Laporan Pelaksanaan Kegiatan (tampil di website)

tb_pages#23 'Laporan Pelaksanaan Kegiatan' (status=1, tampil): kedua edit disetujui. Ganti 'Pengadilan Negeri Gianyar' (5x) dengan 'Pengadilan Negeri Gunung Sugih' dan 'Kabupaten Gianyar' (1x) dengan 'Kabupaten Lampung Tengah'. Setelah itu semua 6 kemunculan 'Gianyar' tertangani. Tidak ada referensi pengadilan lain yang terlewat. 10 tautan Google Drive laporan 2013-2022 tetap perlu diperiksa manual.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | ganti | Pengadilan Negeri Gianyar | Pengadilan Negeri Gunung Sugih |
| deskripsi | ganti | Kabupaten Gianyar | Kabupaten Lampung Tengah |

**Perlu ditinjau admin:**
- Tabel laporan berisi 10 tautan Google Drive (drive.google.com/file/d/...) untuk tahun 2013 s.d. 2022. Teks halaman ini disalin dari website PN Gianyar, jadi besar kemungkinan file-file tersebut adalah Laporan Tahunan PN Gianyar, bukan PN Gunung Sugih. Isi file tidak dapat diperiksa secara lokal (tanpa akses jaringan). Admin konten perlu membuka setiap tautan: jika file milik pengadilan lain, ganti dengan file laporan PN Gunung Sugih tahun yang sama atau hapus baris tersebut. Baris 2022 (target=_blank) formatnya berbeda dari yang lain, jadi kemungkinan pernah diedit terpisah. Periksa juga baris ini.
- Dua URL tautan memiliki sisa teks yang tidak valid setelah parameter, yaitu '?usp=sharingLaporan_Tahunan_Tahun_2013' dan '?usp=sharingLaporan_Tahunan_Tahun_2020'. Rapikan saat tautan diganti.
- Perlu diprioritaskan: setelah nama diganti menjadi PN Gunung Sugih, ke-10 tautan Google Drive laporan 2013-2022 akan tampil sebagai 'Laporan Tahunan Pengadilan Negeri Gunung Sugih'. Halaman ini disalin dari website PN Gianyar, jadi kemungkinan besar file tersebut adalah laporan PN Gianyar. Admin konten harus membuka setiap tautan. Jika file milik pengadilan lain, ganti dengan laporan PN Gunung Sugih untuk tahun yang sama atau hapus baris tabelnya. Lakukan ini sebelum atau bersamaan dengan penggantian nama.

<details><summary>Dipertahankan</summary>

- judul 'Laporan Pelaksanaan Kegiatan' bersifat umum dan tidak menyebut pengadilan lain.
- Struktur tabel, label 'Laporan Pelaksanaan Kegiatan 2013' s.d. '2022', dan teks 'Link Download' tidak menyebut pengadilan mana pun.
- deskripsi_seo kosong dan image NULL, jadi tidak ada referensi pengadilan lain.

</details>

### tb_pages #41 — Kepegawaian, Organisasi dan Tata Laksana (tampil di website)

tb_pages#41 (Kepegawaian, Organisasi dan Tata Laksana, status=1, shown on the site): approved 1 swap in deskripsi, 'Rapat Pengadilan Negeri Tabanan' -> 'Rapat Pengadilan Negeri Gunung Sugih' (1 occurrence). No other references to another court in judul, deskripsi, deskripsi_seo or image (no URLs, emails, phone numbers or class mentions).

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | ganti | Rapat Pengadilan Negeri Tabanan | Rapat Pengadilan Negeri Gunung Sugih |

<details><summary>Dipertahankan</summary>

- Bagian lain di deskripsi (TUPOKSI Kasubbag Kepegawaian, Organisasi dan Tata Laksana, daftar tugas pokok Pengelola Kepegawaian, SIKEP/SIASN) bersifat umum dan tidak menyebut pengadilan lain.
- Kolom judul ('Kepegawaian, Organisasi dan Tata Laksana') serta deskripsi_seo/image (kosong) tidak menyebut pengadilan lain.

</details>

### tb_pages #42 — Umum dan Keuangan (tampil di website)

tb_pages#42 'Umum dan Keuangan' (status=1, tampil di website). Kolom deskripsi dibaca ulang dari database. Ada 2 edit yang disetujui, masing-masing kata yang dicari muncul tepat 1 kali: 'Pengadilan Negeri Tabanan' diganti menjadi 'Pengadilan Negeri Gunung Sugih', dan 'PT Gunung Sugih' (pengadilan yang tidak ada) diganti menjadi 'PT Tanjung Karang'. Tidak ada referensi lain yang terlewat: kata 'Tabanan' hanya muncul 1 kali, dan tidak ada 'Denpasar', 'Bali', URL, atau domain .go.id. 'KPPN Metro' (3 kali) dan 'KPPN' tanpa nama kota adalah kantor perbendaharaan, jadi dipertahankan. Kolom judul, deskripsi_seo, dan image tidak memuat referensi pengadilan lain.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | ganti | Pengadilan Negeri Tabanan | Pengadilan Negeri Gunung Sugih |
| deskripsi | ganti | PT Gunung Sugih | PT Tanjung Karang |

**Perlu ditinjau admin:**
- Uraian tugas per jabatan (Kasubag Umum dan Keuangan, Analis Pengelolaan Keuangan APBN, Pranata Keuangan APBN, Arsiparis, Bendahara, Pengelola BMN) disalin dari website PN Tabanan; mohon admin konten memastikan rincian tugas tambahan tersebut memang berlaku di PN Gunung Sugih (tidak ada nama pejabat atau angka yang perlu dihapus).
- Uraian tugas per jabatan (Kasubag Umum dan Keuangan, Analis Pengelolaan Keuangan APBN, Pranata Keuangan APBN, Arsiparis, Bendahara, Pengelola BMN) berasal dari website PN Tabanan. Mohon admin konten memastikan rincian tugas tambahan tersebut memang berlaku di PN Gunung Sugih. Halaman ini tidak memuat nama pejabat, nomor telepon, atau angka yang perlu dihapus.
- Mohon admin konten memastikan rekonsiliasi Bendahara memang dilakukan ke KPPN dan Pengadilan Tinggi Tanjung Karang, serta SPM memang diantar ke KPPN Metro. Kedua hal ini tidak termasuk fakta PNGS yang sudah diverifikasi, tetapi wajar untuk wilayah Lampung Tengah.

<details><summary>Dipertahankan</summary>

- 'KPPN Metro' (3x) - kantor perbendaharaan, bukan pengadilan; KPPN Metro melayani wilayah Lampung Tengah, jadi sudah sesuai untuk PNGS.
- Generic references 'Pimpinan Pengadilan Negeri', aplikasi SAKTI, SIMAN, e-SADEWA, SIMARI, Komdanas, SAS, simponi - istilah/aplikasi nasional Mahkamah Agung/Kemenkeu, bukan identitas pengadilan lain.
- Kolom judul ('Umum dan Keuangan'), deskripsi_seo (kosong), image (kosong) - tidak ada referensi pengadilan lain.

</details>

### tb_pages #48 — Aksesibilitas Difabel (tampil di website)

tb_pages#48 'Aksesibilitas Difabel' (status=1, ditampilkan): both swaps are approved and verified (1 occurrence each; deskripsi_seo becomes 246 characters, under the 255 limit). The proposal missed no other-court references. Admin needs to verify the claimed accessibility features and shortcuts, which the code in web/ does not implement.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | ganti | Pengadilan Negeri Tabanan | Pengadilan Negeri Gunung Sugih |
| deskripsi_seo | ganti | Pengadilan Negeri Sragen | PN Gunung Sugih |

**Perlu ditinjau admin:**
- deskripsi: This text comes from another court's website template. It says the site has accessibility features (font size control, color contrast, text-to-speech, a dyslexia font) and lists keyboard shortcuts P/S/E (screen reader), O/U/R (font), H/J/K (contrast) and D (font type). A search of the new website's code (folder web/) found no widget or shortcuts like these. Please check with the website admin whether these features and shortcuts really exist on the PN Gunung Sugih website. If they don't, rewrite or remove the shortcut list so the page makes no false claims.
- deskripsi_seo: The value was cut off at the 255-character limit and ends with 'di situs Penga'. If you like, the admin can tidy the ending (for example to 'di situs Pengadilan.'). This is cosmetic only and not related to branding.
- deskripsi (tb_pages#48, ditampilkan karena status=1): Teks halaman ini disalin dari template situs pengadilan lain. Isinya mengklaim situs punya fitur aksesibilitas (pengatur ukuran font, kontras warna, teks ke suara, font disleksia) serta tombol pintas P/S/E, O/U/R, H/J/K, dan D. Kode website baru (folder web/) tidak memuat widget atau tombol pintas seperti itu: pencarian accesskey/dyslex/speechSynthesis/kontras tidak menemukan apa pun. Mohon admin memastikan fitur tersebut memang ada. Jika tidak ada, tulis ulang atau hapus daftar tombol pintas agar halaman tidak memuat klaim yang keliru.
- deskripsi_seo: Nilainya terpotong di batas 255 karakter dan berakhir dengan 'di situs Penga'. Setelah penggantian nama, panjangnya 246 karakter, jadi admin bisa merapikan akhir kalimat (misalnya menjadi 'di situs Pengadilan.') bila diinginkan. Ini hanya perbaikan kosmetik, tidak terkait branding.

<details><summary>Dipertahankan</summary>

- deskripsi: the general instructions (key combinations for Internet Explorer/Chrome/Safari/Firefox on Windows and Mac, and the WCAG 2.0 mention) are generic and don't mention any court.
- deskripsi and deskripsi_seo: the phrase 'di situs Pengadilan' at the end of the first sentence is generic and names no specific court.
- judul 'Aksesibilitas Difabel' is generic and fine as it is.

</details>

### tb_pages #61 — Standar Pelayanan (tampil di website)

Disetujui: kosongkan deskripsi_seo pada halaman 'Standar Pelayanan' (tb_pages id 61, tampil di website). Isinya kode embed PDF Standar Pelayanan milik PN Gianyar yang terpotong. Find cocok persis dengan seluruh nilai (1 kemunculan). Setelah dikosongkan, meta description diambil dari isi halaman yang memuat SK Standar Pelayanan PN Gunung Sugih. Kolom judul dan deskripsi tidak menyebut pengadilan lain.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi_seo | hapus | &lt;object width="100%" height="800px" data="https://www.pn-gianyar.go.id/uploads/dokumen/1.DOKUMEN_STANDAR_PELAYANAN_.pdf" type="application/pdf">⏎  &lt;embed  wi… | _(dihapus)_ |

**Perlu ditinjau admin:**
- Catatan koreksi untuk proposal, bukan perubahan konten: tb_pages.id_menu=66 tidak menunjuk ke menu_navigasi id=66, karena menu_navigasi id=66 adalah 'Sarana & Prasarana Bagi Penyandang Disabilitas'. Halaman ini ditautkan dari menu_navigasi id=61 (parent 59) dan id=153 (parent 10), keduanya bernama 'Standar Pelayanan' dengan menu_data=61 dan menu_status=1. Karena tb_pages.status=1, halaman tetap tampil di website baru (displayed = true).

<details><summary>Dipertahankan</summary>

- deskripsi: gambar header dari media.pn-gunungsugih.go.id (media milik PNGS sendiri), dipertahankan.
- deskripsi: tiga tautan Google Drive berlabel 'SK Standar Pelayanan Pengadilan Negeri Gunung Sugih 2024/2025/2026', yaitu dokumen milik PNGS sendiri dan tidak menyebut pengadilan lain, dipertahankan.
- judul 'Standar Pelayanan' bersifat umum, dipertahankan.
- Menu induk menu_navigasi id=66 aktif (menu_status=1), dan halaman berstatus 1 sehingga tampil di website.

</details>

### tb_pages #63 — Kompensasi Pelayanan (tampil di website)

tb_pages#63 'Kompensasi Pelayanan' tampil di website baru (status=1; menu navbar menu_navigasi id 63, menu_status=1). Satu-satunya rujukan ke pengadilan lain adalah gambar SK yang dimuat dari media.pn-tabanan.go.id. Rujukan ini tidak bisa diganti otomatis, dan menghapusnya akan mengosongkan halaman, jadi dicek manual oleh admin. Teks judul sudah memakai identitas PN Gunung Sugih. Tidak ada edit otomatis yang disetujui dan tidak ada rujukan yang terlewat.

_Tidak ada perubahan (dipertahankan)._

**Perlu ditinjau admin:**
- deskripsi (muncul 1x): <img alt="" src="https://media.pn-tabanan.go.id//public/images/pn_media_1-6510f7b8765fc.jpeg" style="height:1000px; width:750px" /> — Gambar SK ini diambil langsung dari server media PN Tabanan. Isinya kemungkinan besar SK KPN Tabanan, bukan SK KPN Gunung Sugih, padahal judul halaman menyebut SK KPN Gunung Sugih. Gambar tidak dihapus otomatis karena gambar ini satu-satunya isi halaman; tanpa gambar, halaman hanya berisi judul. Tindakan untuk admin konten: cek isi gambar. Jika memang SK pengadilan lain, ganti dengan hasil pindai SK Kompensasi Pelayanan PTSP milik PN Gunung Sugih yang diunggah ke media PN Gunung Sugih. Jika SK itu belum ada, hapus gambar atau nonaktifkan halaman/menu 'Kompensasi Pelayanan' (menu_navigasi id 63, menu_status=1). Salinan lokal berkas pn_media_1-6510f7b8765fc.jpeg tidak ditemukan di media.pn-gunungsugih.go.id.
- deskripsi (1x): <img alt="" src="https://media.pn-tabanan.go.id//public/images/pn_media_1-6510f7b8765fc.jpeg" style="height:1000px; width:750px" /> — Saya setuju dengan usulan: tandai untuk dicek manual, jangan dihapus otomatis. Gambar ini satu-satunya isi halaman selain judul tebal, jadi kalau dihapus halaman jadi tidak berarti. Catatan untuk admin konten: (1) Gambar dimuat langsung dari server media PN Tabanan, dan isinya kemungkinan besar SK KPN Tabanan, bukan SK KPN Gunung Sugih. (2) Kalau PN Tabanan menghapus berkasnya, gambar di halaman ini ikut rusak. (3) Tidak ada salinan lokal berkas pn_media_1-6510f7b8765fc.jpeg di media.pn-gunungsugih.go.id maupun public_html. Tindakan: unggah pindaian SK Kompensasi Pelayanan PTSP milik PN Gunung Sugih ke media PN Gunung Sugih, lalu ganti atribut src. Kalau SK itu belum ada, hapus gambar dan nonaktifkan halaman (tb_pages id_pages 63, status=1) beserta menu navbar 'Kompensasi Pelayanan' (menu_navigasi id 63, parent_id 59, menu_data 63, menu_status=1).
- deskripsi: judul tebal 'SK KPN Gunung Sugih tentang Kompensasi atas Pelayanan Terpadu Satu Pintu pada Pengadilan Negeri Gunung Sugih' memakai nama PN Gunung Sugih. Namun admin perlu memastikan SK KPN Gunung Sugih tentang kompensasi PTSP memang ada. Kalau tidak ada, judul ini menyebut dokumen yang tidak ada, sehingga lebih baik halaman dinonaktifkan.

<details><summary>Dipertahankan</summary>

- deskripsi: judul tebal "SK KPN Gunung Sugih tentang Kompensasi atas Pelayanan Terpadu Satu Pintu pada Pengadilan Negeri Gunung Sugih" sudah memakai identitas PN Gunung Sugih yang benar, jadi tidak perlu diubah.
- judul, deskripsi_seo (kosong), image (NULL): tidak ada rujukan ke pengadilan lain.

</details>

### tb_pages #64 — Prosedur Pelayanan Bagi Penyadang Disabilitas (tampil di website)

Terverifikasi: tb_pages#64 ("Prosedur Pelayanan Bagi Penyadang Disabilitas", status=1, tampil di website baru) tidak perlu diubah. Saya membaca ulang nilai mentah semua kolom. judul tidak menyebut pengadilan lain. deskripsi (2415 byte) hanya memuat dua domain .go.id, yaitu banner di media.pn-gunungsugih.go.id (milik PN Gunung Sugih sendiri) dan tautan SK di badilum.mahkamahagung.go.id (rujukan resmi Badilum, sah dipertahankan). Frasa "di Pengadilan Negeri" pada judul bagian adalah nama pedoman nasional dari SK Dirjen Badilum 1692/DJU/SK/PS.00/12/2020, bukan nama pengadilan lain (false positive). Landasan hukum UUD 1945, UU 39/1999, UU 8/2016, PP 39/2020, dan CRPD semuanya regulasi nasional. Kolom deskripsi_seo dan image kosong. Tidak ditemukan nama, tautan, SIPP, telepon, email, atau gambar milik pengadilan lain, jadi usulan tanpa edit ini disetujui. Catatan di luar cakupan: judul halaman salah ketik "Penyadang" (seharusnya "Penyandang"). Ini bukan masalah identitas pengadilan, jadi tidak dimasukkan sebagai edit.

_Tidak ada perubahan (dipertahankan)._

<details><summary>Dipertahankan</summary>

- deskripsi: heading '<h2>Pedoman Pelaksanaan Pelayanan Bagi Penyandang Disabilitas di Pengadilan Negeri</h2>' is generic. It is the national pedoman from SK Dirjen Badilum No. 1692/DJU/SK/PS.00/12/2020 for all Pengadilan Negeri and names no specific court. This is the detected hit, and it is a false positive.
- deskripsi: banner <img src="https://media.pn-gunungsugih.go.id//public/images/pn_media_6-698d964b49514.jpg"> is hosted on PN Gunung Sugih's own media domain, not another court's.
- deskripsi: link 'https://badilum.mahkamahagung.go.id/index.php?option=com_attachments&amp;task=download&amp;id=808' (LIHAT SK LENGKAP DI SINI) points to the official Badilum Mahkamah Agung site for the national SK. This is a legitimate reference.
- deskripsi: the legal bases (UUD 1945, UU 39/1999, UU 8/2016, PP 39/2020, CRPD) are national regulations with no court-specific identity.
- judul and deskripsi_seo: no reference to another court (deskripsi_seo is empty).

</details>

### tb_pages #86 — Dasar Hukum atau Regulasi Pengaduan (tampil di website)

tb_pages#86 ('Dasar Hukum atau Regulasi Pengaduan', status=1, tampil di website): satu edit disetujui. Tautan <a> ke PDF PN Jakarta Selatan untuk SK KMA 076/KMA/SK/VI/2009 dihapus, nama SK tetap tampil sebagai teks biasa. String yang dicari ditemukan tepat 1 kali dan tidak ada referensi pengadilan lain yang terlewat. Judul dan deskripsi_seo bersih, sedangkan aset media milik PNGS serta tautan MA (JDIH, SIWAS) tetap dipertahankan.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;a href="http://www.pn-jakartaselatan.go.id/pdf/SK+KMA+No+076+Tahun+2009+Tentang+Penanganan+Pengaduan.pdf" target="_blank">SK KMA Nomor: 076/KMA/SK/VI/2009&lt;/a> | SK KMA Nomor: 076/KMA/SK/VI/2009 |

**Perlu ditinjau admin:**
- Opsional: admin konten dapat memasang ulang tautan SK KMA Nomor 076/KMA/SK/VI/2009 ke dokumen resmi di JDIH Mahkamah Agung (jdih.mahkamahagung.go.id) setelah alamat dokumennya diperiksa sendiri.
- Di luar cakupan (tidak berkaitan dengan pengadilan lain): ada salah ketik 'Kantor Pengadilan Negeri Gunung SUgih' (huruf U kapital), sebaiknya diperbaiki menjadi 'Gunung Sugih'. Kalimat penutup 'Atau melalui: Sistem Online Pengaduan Mahkamah Agung RI.' juga bisa diberi tautan SIWAS atau dilengkapi dengan Layanan Pengaduan 0821-8136-1433 bila admin menghendaki.
- Opsional: pasang kembali tautan SK KMA Nomor 076/KMA/SK/VI/2009 ke dokumen resmi di JDIH Mahkamah Agung (jdih.mahkamahagung.go.id), setelah admin konten memeriksa sendiri alamat dokumennya.
- Periksa tautan Google Drive untuk SK KMA 216/KMA/SK/XII/2011 (drive.google.com/file/d/1e3bJ5l6NfG7P_wOtRxqSGP8lAB9NSvha, ada parameter authuser=1). Pemilik file tidak dapat dipastikan dari database. Bila file ini bukan milik akun PN Gunung Sugih, sebaiknya diganti dengan tautan JDIH Mahkamah Agung. Tidak ada nama pengadilan lain pada teks maupun URL-nya, jadi tautan dibiarkan dulu.
- Nomor SMS 085282490900 pada bagian 'Layanan SMS Khusus Aparatur' dibiarkan karena disajikan sebagai saluran tingkat Mahkamah Agung untuk aparatur peradilan. Admin konten sebaiknya memastikan nomor ini masih aktif dan memang nomor resmi Mahkamah Agung/Badan Pengawasan.
- Di luar cakupan (tidak berkaitan dengan pengadilan lain): ada salah ketik 'Kantor Pengadilan Negeri Gunung SUgih' yang sebaiknya menjadi 'Gunung Sugih'. Selain itu, kalimat ':</strong>' tidak berspasi sebelum <strong>Kantor... dan kalimat 'Sistem Online Pengaduan Mahkamah Agung RI.' bisa diberi tautan SIWAS bila admin menghendaki.

<details><summary>Dipertahankan</summary>

- Gambar banner https://media.pn-gunungsugih.go.id//public/images/pn_media_6-698d92d5d6b2d.jpg: aset milik PN Gunung Sugih sendiri.
- Tautan Google Drive untuk SK KMA 216/KMA/SK/XII/2011: regulasi nasional MA, dan tidak ada nama pengadilan lain di URL maupun di teksnya.
- Tautan jdih.mahkamahagung.go.id (PERMA 9/2016) dan siwas.mahkamahagung.go.id: situs resmi Mahkamah Agung.
- Nomor SMS 085282490900 di bagian 'Layanan SMS Khusus Aparatur': saluran pengaduan tingkat Mahkamah Agung untuk aparatur peradilan, bukan nomor pengadilan lain.
- Bagian 'Pengaduan Khusus PN Gunung Sugih': nama dan alamat (Jl. Negara No. 100, Kec. Gunung Sugih, Kab. Lampung Tengah, Lampung) sudah sesuai identitas PNGS.
- Kolom judul ('Dasar Hukum atau Regulasi Pengaduan') netral; deskripsi_seo dan image kosong.

</details>

### tb_pages #87 — Prosedur Pengaduan (tampil di website)

Saya membaca ulang baris tb_pages#87 (Prosedur Pengaduan, status=1, tampil di website). Proposal tanpa edit sudah benar. Isinya tidak menyebut pengadilan lain sebagai PNGS. Banner ada di domain media PNGS sendiri. PT Tanjung Karang (Jl. Cut Mutia No. 42, +62 721 489076) adalah pengadilan banding atasan PNGS. Kontak Bawas MA (021) 29079177, Mahkamah Agung (021) 3843348, SMS 085282490900, SK KMA 076/2009 dan 216/2011, serta tautan jdih.mahkamahagung.go.id adalah rujukan nasional yang sah. Nomor (0725) 529858 juga muncul di halaman PNGS id 102 bersama WhatsApp PTSP yang terverifikasi. Email pngnssatria@gmail.com tidak ditemukan di tempat lain dan tidak terkait pengadilan lain. Telepon dan email ini cukup dikonfirmasi oleh admin, tidak perlu diubah otomatis. Tidak ada rujukan pengadilan lain yang terlewat.

_Tidak ada perubahan (dipertahankan)._

**Perlu ditinjau admin:**
- Email "pngnssatria@gmail.com" di baris tabel PN Gunung Sugih tidak termasuk kontak terverifikasi (email resmi yang terverifikasi: ptsp.gunungsugih@gmail.com). Tidak ada bukti email ini milik pengadilan lain, jadi tidak diubah otomatis. Mohon admin konten mengonfirmasi apakah email ini masih aktif dan milik PN Gunung Sugih. Jika tidak, ganti dengan ptsp.gunungsugih@gmail.com.
- Nomor "Telp/Fax: (0725) 529858" tidak termasuk daftar kontak terverifikasi, tetapi konsisten dengan halaman PNGS lain (id 102). Mohon admin mengonfirmasi nomor ini masih aktif. Jika tidak, pertimbangkan menggantinya dengan Layanan Pengaduan 0821-8136-1433 atau WhatsApp PTSP 0813-7912-2344.
- Email "pngnssatria@gmail.com" hanya muncul 1x di seluruh database (di baris ini). Polanya tampak akun Gmail pribadi/lama terkait PN Gunung Sugih ("pngns"), bukan email pengadilan lain. Mohon admin memastikan apakah alamat ini memang kanal pengaduan resmi. Jika tidak, ganti dengan ptsp.gunungsugih@gmail.com.

<details><summary>Dipertahankan</summary>

- deskripsi: "(021) 29079177" (1x; terdeteksi sebagai substring "(021) 2907917") ada di baris tabel "Badan Pengawasan MA" bersama alamat Jl. Jend. Ahmad Yani Kav. 58 ByPass, Jakarta Pusat. Ini kontak Badan Pengawasan Mahkamah Agung yang sah, bukan kontak pengadilan lain yang diaku sebagai milik PNGS, jadi tetap dipertahankan.
- deskripsi: "(021) 3843348" (1x) ada di baris tabel "Mahkamah Agung RI" (Jl. Medan Merdeka Utara No. 9 - 13, Jakarta Pusat). Ini nomor Mahkamah Agung yang sah sebagai alamat pengaduan alternatif, jadi tetap dipertahankan.
- deskripsi: baris "PT Tanjung Karang" (Jl. Cut Mutia No. 42, Bandar Lampung, +62 721 489076) adalah pengadilan tingkat banding atasan PNGS, jadi sah dan tetap dipertahankan.
- deskripsi: nomor SMS pengaduan "085282490900" dan rujukan SK KMA 076/KMA/SK/VI/2009 serta SK KMA 216/KMA/SK/XII/2011 adalah ketentuan dan layanan nasional Mahkamah Agung. Tautan jdih.mahkamahagung.go.id juga milik MA. Semuanya tetap dipertahankan.
- deskripsi: gambar banner src="https://media.pn-gunungsugih.go.id//public/images/pn_media_6-698d9420dd072.jpg" ada di domain media milik PNGS sendiri, jadi tetap dipertahankan.
- deskripsi: baris tabel "PN Gunung Sugih Kelas IB" dengan alamat "Jl. Negara&nbsp;No.100, Gunung Sugih" sesuai fakta PNGS yang terverifikasi. Nomor "Telp/Fax: (0725) 529858" memakai kode area Lampung Tengah dan juga muncul di halaman PNGS lain (tb_pages 102) bersama WhatsApp PTSP yang terverifikasi 081379122344. Tidak ada bukti nomor ini milik pengadilan lain, jadi tidak diubah.
- judul "Prosedur Pengaduan", deskripsi_seo (kosong), image (NULL): tidak menyebut pengadilan lain.

</details>

### tb_pages #93 — Prosedur Eksekusi (tampil di website)

tb_pages#93 'Prosedur Eksekusi' (status=1, tampil di website). Satu-satunya rujukan ke pengadilan lain adalah gambar yang di-hotlink dari pn-gianyar.go.id di awal deskripsi. Penghapusannya disetujui: string ditemukan tepat 1 kali dan HTML tetap valid. Sisa teks hanya menyebut 'Pengadilan Negeri' secara umum (8 kali, istilah prosedural) dan tidak memuat URL, email, telepon, atau nama pengadilan lain. Kolom judul dan deskripsi_seo bersih. Tidak ada rujukan yang terlewat.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;p>&lt;img alt="" src="https://pn-gianyar.go.id/public/images/pn--62e8a718501d6.jpg" style="width:100%" />&lt;/p>⏎⏎ | _(dihapus)_ |

**Perlu ditinjau admin:**
- Gambar infografis yang dihapus berasal dari PN Gianyar. Jika ingin tetap ada gambar di halaman ini, admin konten sebaiknya mengunggah infografis Prosedur Eksekusi milik PN Gunung Sugih ke server media.
- Teks prosedur kemungkinan juga disalin dari situs PN Gianyar. Isinya generik, tetapi sebaiknya admin mencocokkannya dengan SOP eksekusi yang berlaku di PN Gunung Sugih.
- Gambar infografis di awal halaman berasal dari PN Gianyar dan dihapus. Kalau halaman ini tetap perlu gambar, admin konten sebaiknya mengunggah infografis Prosedur Eksekusi milik PN Gunung Sugih ke server media.
- Teks prosedur kemungkinan juga disalin dari situs PN Gianyar. Isinya generik (HIR/RBg, tidak menyebut nama pengadilan, pejabat, biaya, atau kontak), tetapi sebaiknya admin mencocokkannya dengan SOP eksekusi yang berlaku di PN Gunung Sugih. Penyebutan 'Kepaniteraan Hukum' juga perlu disesuaikan dengan nama unit di PN Gunung Sugih.

<details><summary>Dipertahankan</summary>

- 'Pengadilan Negeri/Pengadilan Tinggi/Mahkamah Agung' pada judul syarat permohonan: menyebut jenjang peradilan secara umum, bukan pengadilan tertentu.
- 'Ketua Pengadilan Negeri', 'Kepaniteraan Hukum', 'cap stempel basah PN': istilah prosedural yang umum, tidak menyebut nama pengadilan lain.
- Isi prosedur eksekusi (Pasal 196/197 HIR, Pasal 207/208 RBg, sita jaminan/eksekusi, konstatering): ketentuan hukum acara yang berlaku secara nasional.
- Kolom judul ('Prosedur Eksekusi') dan deskripsi_seo (kosong): tidak ada rujukan ke pengadilan lain.

</details>

### tb_pages #102 — Contoh Surat Gugatan Perceraian & Permohonan Ganti Nama (tampil di website)

tb_pages#102 (tampil, status=1): satu hapus disetujui, yaitu elemen <h1><img> yang ditautkan dari media.pn-tabanan.go.id (ditemukan tepat 1 kali). Selain itu tidak ada referensi pengadilan lain di judul atau deskripsi; deskripsi_seo dan image bernilai NULL. Nama PN Gunung Sugih, kelas I B, dan WhatsApp 081379122344 tetap dipertahankan. Tautan Google Docs dan telepon (0725) 529858 diperiksa manual oleh admin.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;h1>&lt;img alt="" src="https://media.pn-tabanan.go.id//public/images/pn_media_1-650cf91974e62.jpg" style="height:535px; width:646px" />&lt;/h1> | _(dihapus)_ |

**Perlu ditinjau admin:**
- Periksa isi dan pemilik dokumen Google Docs pada kedua tautan (DOC CONTOH SURAT GUGATAN dan DOC CONTOH SURAT PERMOHONAN; keduanya menunjuk dokumen yang sama, id 1kT6MkA1METInYthR0IuZVO0jH6jmdNzXVf4oAh0). Halaman ini kemungkinan disalin dari situs PN Tabanan. Jika template menyebut 'Pengadilan Negeri Tabanan' atau pengadilan lain, ganti dengan template milik PN Gunung Sugih. Pastikan juga tautan surat permohonan memang dokumen yang berbeda dari surat gugatan.
- Konfirmasi bahwa nomor telepon (0725) 529858 masih nomor resmi PN Gunung Sugih. Nomor ini tidak termasuk data terverifikasi; jika tidak aktif, hapus klausa 'nomer telepon kami di : (0725) 529858,' dan sisakan WhatsApp PTSP.
- Setelah gambar dari media.pn-tabanan.go.id dihapus, admin boleh mengunggah tangkapan layar panduan unduh sendiri ke media PN Gunung Sugih bila diperlukan (opsional).
- Nomor (0725) 529858 juga dipakai di tb_pages#87 (Prosedur Pengaduan) sebagai Telp/Fax PN Gunung Sugih Kelas IB. Baris yang sama memakai email pngnssatria@gmail.com, yang berbeda dari email terverifikasi ptsp.gunungsugih@gmail.com. Konfirmasi keduanya sekaligus agar kontak di semua halaman konsisten.

<details><summary>Dipertahankan</summary>

- 'Pengadilan Negeri Gunung Sugih' (2x) and 'Pengadilan Negeri Gunung Sugih Kelas I B': the correct PNGS name and class (Kelas IB).
- 'Whatsapp kami : 081379122344': matches the verified PNGS PTSP WhatsApp (0813-7912-2344).
- '(0725) 529858': not another court's identity. The 0725 area code is the Lampung Tengah/Metro region, and the same number appears in tb_pages 102 and 87 (Prosedur Pengaduan) as 'Telp/Fax' for PN Gunung Sugih Kelas IB. It is not in the verified facts, so it is not changed and is listed under manual review.
- judul 'Contoh Surat Gugatan Perceraian & Permohonan Ganti Nama': generic, no other court's identity.
- Both Google Docs links (doc id 1kT6MkA1METInYthR0IuZVO0jH6jmdNzXVf4oAh0..., used for both GUGATAN and PERMOHONAN): their content cannot be checked without network access, and removing them would make the page meaningless, so they are kept and listed under manual review.
- The deskripsi_seo and image columns are empty, so there is nothing to check.

</details>

### tb_pages #109 — Ruang Sidang Anak (tampil di website)

tb_pages#109 'Ruang Sidang Anak' (status=1, tampil lewat URL langsung, tidak ada di navbar): proposal tanpa edit sudah benar. Kolom judul tidak menyebut pengadilan lain. deskripsi_seo dan image bernilai NULL. Rujukan ke pengadilan lain hanya ada di 3 src <img> dari media.pn-tabanan.go.id, dan penghapusannya akan mengosongkan halaman. Karena itu baris ini ditandai untuk ditinjau admin: ganti dengan foto PN Gunung Sugih atau nonaktifkan halaman. Tidak ada rujukan yang terlewat.

_Tidak ada perubahan (dipertahankan)._

**Perlu ditinjau admin:**
- deskripsi: seluruh isi halaman hanya berupa 3 tag <img> yang dimuat dari server media PN Tabanan (media.pn-tabanan.go.id muncul 3 kali: pn_media_1-65323c2a3967d.jpeg, pn_media_1-65323c2e1fa19.jpeg, pn_media_1-65323c31bf9da.jpeg). Hampir pasti ini foto ruang sidang anak milik PN Tabanan, bukan milik PN Gunung Sugih. Ketiga gambar tidak dihapus otomatis karena halaman akan kosong. Admin konten perlu mengganti ketiga gambar dengan foto Ruang Sidang Anak PN Gunung Sugih yang diunggah ke media PN Gunung Sugih. Pilihan lain: nonaktifkan halaman (status=0) sampai foto pengganti tersedia.
- Catatan: halaman berstatus aktif (status=1) tetapi tidak ditautkan dari menu_navigasi mana pun (tidak ada baris dengan menu_data=109 atau nama/slug berisi 'anak'). Halaman tetap bisa dibuka lewat URL langsung.
- Terverifikasi ulang: kolom deskripsi tb_pages#109 (421 byte) hanya berisi 3 paragraf <p><img ...></p>, dan media.pn-tabanan.go.id muncul tepat 3 kali (pn_media_1-65323c2a3967d.jpeg, pn_media_1-65323c2e1fa19.jpeg, pn_media_1-65323c31bf9da.jpeg). Tidak ada teks lain. Menghapus gambar akan membuat halaman kosong, jadi tidak ada edit otomatis yang disetujui. Admin konten perlu mengunggah foto Ruang Sidang Anak PN Gunung Sugih ke media PN Gunung Sugih untuk menggantikan ketiga gambar, atau menonaktifkan halaman (status=0) sampai foto pengganti tersedia.
- Terverifikasi: tidak ada baris menu_navigasi yang menautkan halaman ini (menu_data tidak berisi 109; tidak ada menu_name/menu_slug berisi 'anak'). Halaman berstatus aktif (status=1), jadi tetap bisa dibuka lewat URL langsung.

<details><summary>Dipertahankan</summary>

- judul "Ruang Sidang Anak": judul umum yang tidak menyebut pengadilan mana pun, jadi tetap dipakai.
- Atribut style tinggi/lebar pada tag <img> dan struktur <p>: hanya markup tampilan, tidak terkait identitas pengadilan.

</details>


## Tabel `tb_zona_integritas`

### tb_zona_integritas #3 — Area I Manajemen Perubahan (TIDAK tampil di website)

Both proposed edits are approved. 17 PDF icons hotlinked from pn-rotendao.go.id (11 at width:26px and 6 at width:25px) are replaced with the text 'PDF'. The links stay clickable, the HTML stays balanced, and no reference to PN Rote Ndao remains. The 17 Google Drive links need a manual check because they may be PN Rote Ndao documents. This row is in the legacy table tb_zona_integritas and is not displayed on the new website (displayed=false).

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | ganti | &lt;img class="img-thumbnail" src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" style="width:26px" /> | PDF |
| deskripsi | ganti | &lt;img class="img-thumbnail" src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" style="width:25px" /> | PDF |

**Perlu ditinjau admin:**
- Periksa 17 tautan Google Drive di kolom deskripsi. Seluruh isi baris ini tampaknya disalin dari website PN Rote Ndao (ikon PDF-nya diambil dari pn-rotendao.go.id), jadi dokumen di Drive (SK Tim Kerja, Rencana Kerja, Monev, Role Model, Komitmen Pimpinan, dll.) kemungkinan milik PN Rote Ndao, bukan PN Gunung Sugih. Buka tiap tautan. Jika dokumennya milik pengadilan lain, ganti dengan dokumen ZI PN Gunung Sugih atau hapus barisnya.
- 'Dokumen Komitmen Dalam Perubahan' muncul dua kali dengan tautan Drive yang berbeda (13uH9J3U... dan 1piKkPdT...). Pastikan isinya dan beri judul yang membedakan.
- Baris ini ada di tabel legacy tb_zona_integritas yang tidak dipakai website baru (website baru memakai tabel zona_integritas). Pastikan konten setara di tabel zona_integritas tidak memuat tautan atau dokumen yang sama.
- Periksa 17 tautan Google Drive di kolom deskripsi. Ikon PDF di baris ini diambil dari pn-rotendao.go.id, jadi kontennya kemungkinan disalin dari website PN Rote Ndao, dan dokumen di Drive (SK Tim Kerja, Rencana Kerja, Monev, Role Model, Komitmen Pimpinan, dll.) mungkin milik pengadilan lain. Buka setiap tautan. Jika dokumennya bukan milik PN Gunung Sugih, ganti dengan dokumen ZI PN Gunung Sugih atau hapus barisnya.
- 'Dokumen Komitmen Dalam Perubahan' muncul dua kali dengan tautan Drive yang berbeda (13uH9J3U... dan 1piKkPdT...). Pastikan isi keduanya dan beri judul yang membedakan.
- Baris ini ada di tabel legacy tb_zona_integritas dan tidak ditampilkan di website baru. Tabel zona_integritas yang dipakai website baru sudah diperiksa: tidak memuat pn-rotendao maupun tautan Drive dari baris ini.

<details><summary>Dipertahankan</summary>

- judul 'Area I Manajemen Perubahan' and the heading structure (PEMENUHAN, 1-4 Tim Kerja / Rencana Pembangunan ZI / Pemantauan dan Evaluasi / Perubahan Pola Pikir, REFORM) follow the national Zona Integritas WBK/WBBM framework that applies to every work unit. None of it carries another court's identity.
- The document names (Dokumen Pembentukan Tim Kerja, Rencana Kerja, Komitmen Pimpinan, etc.) are generic labels with no court name, so they stay.
- The 17 drive.google.com link URLs are not changed. They are not on another court's domain, and their ownership cannot be checked without network access (see manualReview).

</details>

### tb_zona_integritas #4 — Area II Manajemen Penataan Tata Laksana (TIDAK tampil di website)

Disetujui: ganti 16 tag <img> ikon PDF yang di-hotlink dari pn-rotendao.go.id dengan label teks [PDF] (16 kemunculan sudah dihitung pada nilai mentah). Tidak ada referensi pengadilan lain yang terlewat. 16 tautan Google Drive perlu diperiksa manual. Tabel ini legacy dan tidak tampil di website baru.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | ganti | &lt;img class="img-thumbnail" src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" style="width:25px" /> | [PDF] |

**Perlu ditinjau admin:**
- Ke-16 tautan Google Drive (bukti dukung Area II: SOP, SPBE, Keterbukaan Informasi Publik, Reform) kemungkinan besar ikut tersalin dari situs PN Rote Ndao bersama ikon PDF-nya. Buka setiap tautan dan periksa pemilik serta isi dokumennya. Bila dokumen itu milik PN Rote Ndao atau pengadilan lain, ganti dengan tautan dokumen PN Gunung Sugih atau hapus barisnya.
- Tabel tb_zona_integritas adalah tabel legacy dan tidak ditampilkan di website baru (aplikasi memakai tabel zona_integritas). Perubahan ini hanya untuk merapikan data; bila konten Area II juga ada di tabel zona_integritas, periksa juga baris di sana.
- Ke-16 tautan Google Drive (bukti dukung Area II: SOP, SPBE, Keterbukaan Informasi Publik, Reform) kemungkinan besar ikut tersalin dari situs PN Rote Ndao bersama ikon PDF-nya. Buka setiap tautan dan periksa pemilik serta isi dokumennya. Bila dokumen milik PN Rote Ndao atau pengadilan lain, ganti dengan tautan dokumen PN Gunung Sugih atau hapus barisnya.
- Tabel tb_zona_integritas adalah tabel legacy dan tidak ditampilkan di website baru. Website baru memakai tabel zona_integritas, dan baris 'AREA II' (id 2) di sana sudah diperiksa: tidak berisi tautan Google Drive maupun ikon pn-rotendao, jadi tidak perlu diubah karena alasan ini.
- Ikon pn-rotendao yang sama juga ada di 5 baris lain tb_zona_integritas (masing-masing 15–23 kemunculan). Pastikan baris-baris itu juga ditangani dengan cara yang sama agar seragam.

<details><summary>Dipertahankan</summary>

- judul 'Area II Manajemen Penataan Tata Laksana' and the section headings (PEMENUHAN, REFORM, SOP, SPBE, Keterbukaan Informasi Publik) are the generic national Zona Integritas framework, not another court's identity.
- The document labels (e.g. 'Dokumen SOP Mengacu Pada Peta Proses Bisnis', 'Dokumen SPBE Yang Terintegrasi') are generic ZI evidence names and name no court.
- Columns zona_kategori (NULL), datepost, user_id and sts have no other-court references.

</details>

### tb_zona_integritas #5 — Area III Penataan Sistem Manajemen SDM (TIDAK tampil di website)

tb_zona_integritas#5 (legacy, tidak tampil): kedua edit disetujui. Ganti 11+11 ikon iconpdf.jpg yang di-hotlink dari pn-rotendao.go.id dengan label [PDF]. Total 22 kemunculan terverifikasi dan tidak ada referensi teks pengadilan lain yang terlewat. Ke-22 tautan Google Drive perlu dicek manual. Tabel baru zona_integritas tidak memuat konten ini.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;img class="img-thumbnail" src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" style="width:26px" /> | [PDF] |
| deskripsi | hapus | &lt;img class="img-thumbnail" src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" style="width:25px" /> | [PDF] |

**Perlu ditinjau admin:**
- All 22 Google Drive links (drive.google.com/file/d/...) were copied together with this content from the PN Rote Ndao website, so they are very likely PN Rote Ndao's Zona Integritas evidence documents, not PN Gunung Sugih's. They could not be checked (no network access). The content admin needs to open them: if they belong to another court, replace them with PN Gunung Sugih's own documents or deactivate this row (sts=0).
- This row is in the legacy table tb_zona_integritas, which the new website does not display (the new app uses the zona_integritas table). Check whether the same content was migrated into zona_integritas, so the same links/documents can be cleaned up there too.
- Kolom deskripsi berisi 22 tautan Google Drive (drive.google.com/file/d/...) yang tersalin bersama ikon dari situs PN Rote Ndao. Kemungkinan besar ini dokumen bukti Zona Integritas Area III milik PN Rote Ndao, bukan PN Gunung Sugih. Admin konten perlu membuka tautan tersebut: bila milik pengadilan lain, ganti dengan dokumen PN Gunung Sugih sendiri atau nonaktifkan baris ini (sts=0; saat ini sts=1).
- Sudah dicek: tabel baru zona_integritas (dipakai website baru) TIDAK memuat konten ini. Baris id=3 'AREA III' hanya berisi teks pengantar singkat tanpa tautan pn-rotendao dan tanpa tautan Drive yang sama, jadi tidak perlu pembersihan serupa di sana. Baris tb_zona_integritas#5 adalah tabel legacy dan tidak tampil di website baru.
- Catatan teknis: nilai deskripsi memakai akhir baris CRLF (73 karakter \r). Kedua find string berada dalam satu baris sehingga tidak terpengaruh, tetapi jangan menormalkan akhir baris saat menyimpan.

<details><summary>Dipertahankan</summary>

- The title (judul) and section headings (PEMENUHAN, REFORM, items 1-6) are generic Area III Zona Integritas components and do not name another court.
- The document names (Peta Jabatan dan Analisis Jabatan, Pola Mutasi Internal, Training Need Analysis, SIKEP, Reward dan Punishment, etc.) are standard ZI evidence names. They contain no other court's name, officials or contacts.
- The judul column has no other-court references. The typo 'SIstem' in the first <strong> is outside the scope of this cleanup.

</details>

### tb_zona_integritas #6 — Area IV Penguatan Akuntabilitas (TIDAK tampil di website)

tb_zona_integritas#6 (legacy, tidak tampil): satu edit disetujui, yaitu mengganti 15 tag <img> ikon PDF yang di-hotlink dari pn-rotendao.go.id dengan label teks [PDF]. Kemunculannya terverifikasi tepat 15 kali, HTML tetap valid, dan tautan tetap bisa diklik. Tidak ada rujukan pengadilan lain yang terlewat di kolom judul, deskripsi, maupun kolom lain. Ke-15 tautan Google Drive perlu diperiksa manual karena kemungkinan berisi dokumen PN Rote Ndao.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;img class="img-thumbnail" src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" style="width:26px" /> | [PDF] |

**Perlu ditinjau admin:**
- Ke-15 tautan Google Drive (mis. drive.google.com/file/d/1owLmKHqG283_XKadUxT1S3yAJBWsm224, ...135NlZH6H-g4..., ...1vilfy5JbRJCp...) disalin bersama konten dari website PN Rote Ndao, jadi kemungkinan besar berisi dokumen ZI (SAKIP, Penetapan Kinerja, IKU, LKjIP, dll.) milik PN Rote Ndao, bukan PN Gunung Sugih. Isinya belum diperiksa karena akses jaringan belum disetujui. Admin konten perlu membuka tiap tautan. Bila dokumennya milik pengadilan lain, ganti dengan tautan dokumen ZI Area IV milik PN Gunung Sugih atau hapus barisnya.
- Tabel tb_zona_integritas adalah tabel legacy dan tidak tampil di website baru (aplikasi baru memakai tabel zona_integritas). Periksa juga apakah tabel zona_integritas di aplikasi baru memuat tautan Drive atau ikon pn-rotendao yang sama.
- Baris lain di tabel ini (id 3, 4, 5, 7, 8: Area I-III, V, VI) juga memakai ikon iconpdf.jpg dan kemungkinan berasal dari sumber yang sama. Tinjau dengan pola yang sama.
- Ke-15 tautan Google Drive di deskripsi (drive.google.com/file/d/1owLmKHqG283_..., 135NlZH6H-g4-..., 1m2kPchmbNkM..., 1biFoN7pek0V..., 1vW-EnDXlYfm..., 1JztFsYjpREz..., 10yLTNkyckWa..., 1CSFhGSw-Yn9..., 1akUL94vcxnv..., 19oWKD0vo3eQ..., 1eQQuJJ9xhqq..., 1cFgY4Lh4rD2..., 1xfqY7727Ye5..., 1lqi9iAYYLyb..., 1vilfy5JbRJC...) disalin bersama ikon dari website PN Rote Ndao. Kemungkinan besar isinya dokumen ZI Area IV milik PN Rote Ndao. Admin konten perlu membuka tiap tautan. Bila dokumen milik pengadilan lain, ganti dengan tautan dokumen PN Gunung Sugih atau hapus paragrafnya. Isi tautan belum diverifikasi karena tidak ada akses jaringan.
- Ikon hotlink pn-rotendao.go.id yang sama juga ada di tb_zona_integritas id 3, 4, 5, 7, dan 8 (6 baris total, termasuk id 6). Terapkan pola penggantian yang sama setelah tiap baris diverifikasi sendiri.
- Sudah dicek: tabel zona_integritas yang dipakai aplikasi baru (kolom id, nama_kategori, deskripsi) tidak memuat 'rotendao'. Baris legacy ini tidak tampil di website baru.

<details><summary>Dipertahankan</summary>

- judul "Area IV Penguatan Akuntabilitas": judul area ZI yang generik (standar Zona Integritas nasional), tidak menyebut pengadilan lain.
- Struktur teks (PEMENUHAN, Keterlibatan Pimpinan, Pengelolaan Akuntabilitas Kinerja, REFORM, dan nama-nama dokumen seperti Dokumen Penyusunan SAKIP): istilah generik ZI dan tidak menyebut identitas pengadilan lain.
- Kolom datepost, user_id, sts: tidak ada referensi ke pengadilan lain.

</details>

### tb_zona_integritas #7 — Area V Penguatan Pengawasan (TIDAK tampil di website)

Kedua edit disetujui: 10 + 13 ikon PDF yang di-hotlink dari pn-rotendao.go.id diganti label [PDF], jumlah kemunculannya sudah dicek tepat, dan tidak tersisa referensi rotendao. Di nilai mentah hanya ada dua host, drive.google.com dan pn-rotendao.go.id, dan tidak ada referensi pengadilan lain yang terlewat. Tabel ini legacy dan tidak tampil di website baru. Kepemilikan dokumen Google Drive perlu dicek manual.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | ganti | &lt;img class="img-thumbnail" src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" style="width:26px" /> | [PDF] |
| deskripsi | ganti | &lt;img class="img-thumbnail" src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" style="width:25px" /> | [PDF] |

**Perlu ditinjau admin:**
- Ke-23 tautan Google Drive (drive.google.com/file/d/...) belum bisa dipastikan pemiliknya karena tidak diakses (tanpa izin jaringan). Seluruh HTML halaman ini tampaknya disalin dari situs PN Rote Ndao, jadi dokumen-dokumennya kemungkinan besar milik PN Rote Ndao. Admin konten perlu membuka setiap tautan. Bila dokumen milik pengadilan lain, ganti dengan dokumen ZI PN Gunung Sugih atau hapus paragraf <p> tautan tersebut.
- Tabel tb_zona_integritas adalah tabel legacy dan tidak ditampilkan di website baru (aplikasi memakai tabel zona_integritas, yang tidak memuat referensi pn-rotendao maupun tautan Drive ini). Perbaikan ini hanya untuk kebersihan data. Baris 3, 4, 5, 6, dan 8 memakai pola ikon pn-rotendao yang sama dan perlu ditangani dengan cara yang konsisten.
- Ada typo di teks asli: 'Sistem Pegendalian Intern Pemerintah' seharusnya 'Pengendalian'. Typo ini di luar cakupan branding, jadi tidak diubah.
- Tabel tb_zona_integritas (baris id=7, sts=1) adalah tabel legacy. Aplikasi baru (web/app/Models/IntegrityZone.php) hanya membaca tabel zona_integritas, yang 8 barisnya tidak memuat 'rotendao' maupun tautan drive.google.com. Edit ini hanya untuk kebersihan data dan tidak mengubah tampilan website.
- Ke-23 tautan Google Drive (drive.google.com/file/d/...) disalin bersama HTML dari situs PN Rote Ndao, jadi dokumennya kemungkinan besar milik PN Rote Ndao. Admin konten perlu membuka setiap tautan. Bila dokumen milik pengadilan lain, ganti dengan dokumen ZI PN Gunung Sugih atau hapus paragraf <p> tautan tersebut. Tautan tidak diakses dalam verifikasi ini (tanpa akses jaringan).
- Setelah ikon diganti dengan '[PDF]', paragraf pertama menjadi '[PDF] Area V Penguatan Pengawasan' (tautan dokumen ringkasan Area V). Paragraf ini perlu ikut dicek pemilik dokumennya.

<details><summary>Dipertahankan</summary>

- judul 'Area V Penguatan Pengawasan' dan judul sub-bagian (Pengendalian Gratifikasi, SPIP, Pengaduan Masyarakat, Whistle Blowing System, Penanganan Benturan Kepentingan, PEMENUHAN/REFORM) adalah istilah generik Zona Integritas yang berlaku untuk semua satker, tidak menyebut pengadilan lain.
- Label dokumen (mis. 'Dokumen Bukti Lapor LHKPN', 'Dokumen Penerapan WBS') adalah teks generik tanpa nama pengadilan.
- Selain 23 URL ikon pn-rotendao.go.id, baris ini tidak memuat domain, nama, alamat, atau kontak pengadilan lain. Pemeriksaan regex pn-*.go.id hanya menemukan pn-rotendao.go.id.

</details>

### tb_zona_integritas #8 — Area VI Penguatan Kualitas Pelayanan Publik (TIDAK tampil di website)

Proposal disetujui: tidak ada edit otomatis. Baris legacy tb_zona_integritas#8 tidak tampil di website baru. Hasil cek ulang sama dengan proposal: ada 23 ikon hotlink dari pn-rotendao.go.id dan 23 tautan Google Drive (22 unik, 1 duplikat), dan semuanya perlu ditinjau manual. Tidak ditemukan referensi pengadilan lain yang terlewat.

_Tidak ada perubahan (dipertahankan)._

**Perlu ditinjau admin:**
- Ikon PDF dipasang langsung dari server pengadilan lain: src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" muncul 23 kali di kolom deskripsi. Penggantian tidak diusulkan karena belum ada ikon PDF milik PN Gunung Sugih di repository, dan alamat aset baru tidak boleh dikarang. Menghapus <img> juga tidak diusulkan, karena setiap tautan <a> hanya berisi ikon itu. Kalau ikonnya dihapus, ke-23 tautan dokumen jadi kosong dan tidak bisa diklik. Saran untuk admin: unggah ikon PDF sendiri ke server media PN Gunung Sugih, lalu ganti ke-23 src tersebut. Cara lain, ganti <img> dengan teks tautan seperti 'Unduh'.
- Ke-23 tautan Google Drive (file/folder dokumen ZI Area VI) disalin bersama konten dari situs PN Rote Ndao (pn-rotendao.go.id). Besar kemungkinan dokumen itu milik PN Rote Ndao, bukan dokumen PN Gunung Sugih. Admin konten perlu membuka tiap tautan untuk memastikan pemiliknya, lalu mengganti dengan tautan dokumen ZI PN Gunung Sugih atau menghapus baris dokumen yang tidak dimiliki.
- Ada duplikat: tautan 'Dokumen Inovasi Pelayanan Publik' (folder 1yFYi5p46Htjp7EcoxdkJU-DkRL1RqZRR) muncul dua kali berturut-turut di bagian REFORM. Tinjau sekalian saat merapikan baris ini.
- Karena tabel ini tidak dipakai website baru, pembersihan baris ini prioritasnya rendah. Opsi lain: biarkan saja, atau nonaktifkan (sts) setelah disetujui admin.
- Hasil verifikasi ulang tb_zona_integritas#8 (kolom deskripsi, panjang 6599 byte, sts=1): string src="http://pn-rotendao.go.id//uploads/iconpdf.jpg" ada tepat 23 kali, di 23 <img> di dalam 23 <a>. Semua URL di baris ini hanya mengarah ke dua host, yaitu pn-rotendao.go.id (23 kali, semuanya ikon) dan drive.google.com (23 kali). Kolom judul bersih dan tidak menyebut pengadilan lain.
- Tautan Google Drive: ada 23 tautan, tetapi hanya 22 dokumen/folder yang berbeda karena folder 1yFYi5p46Htjp7EcoxdkJU-DkRL1RqZRR muncul 2 kali di bagian REFORM. Pemilik tautan tidak bisa dicek tanpa membuka jaringan, jadi status kepemilikannya tetap 'kemungkinan milik PN Rote Ndao'. Admin perlu membukanya secara manual.
- Ikon PDF: tidak ada file iconpdf* di repository, sehingga belum ada aset pengganti milik PN Gunung Sugih. Setelah admin mengunggah ikon ke server media PN Gunung Sugih, ke-23 src bisa diganti sekaligus dengan satu replace (find persis: http://pn-rotendao.go.id//uploads/iconpdf.jpg, 23 kemunculan).
- Status tampil sudah dikonfirmasi: model web/app/Models/IntegrityZone.php memakai tabel zona_integritas (kolom nama_kategori dan deskripsi), bukan tb_zona_integritas. Di tabel zona_integritas tidak ada teks 'rotendao' (0 baris), jadi baris #8 ini tidak tampil di website baru.

<details><summary>Dipertahankan</summary>

- Kolom judul 'Area VI Penguatan Kualitas Pelayanan Publik' dan semua label dokumen (Standar Pelayanan, Maklumat Pelayanan, Budaya Pelayanan Prima, PTSP, SPAN Lapor, Survey Kepuasan Masyarakat, Penerapan TI, dll.) adalah istilah umum Zona Integritas yang berlaku di semua satker. Isinya tidak menyebut nama, kontak, atau situs pengadilan lain, jadi teksnya tetap dipakai.
- Baris ini ada di tabel legacy tb_zona_integritas, yang tidak dipakai website baru (website baru memakai tabel zona_integritas). Tabel zona_integritas sudah dicek: isinya hanya teks umum per area tanpa referensi pn-rotendao, jadi baris ini tidak tampil ke publik.

</details>

### tb_zona_integritas #9 — LKE Zona Integritas (TIDAK tampil di website)

tb_zona_integritas#9: tidak ada perubahan otomatis. Deskripsinya hanya satu tautan Google Sheets berlabel 'LKE Zona Integritas PN Gianyar' ('PN Gianyar' muncul 1 kali), yaitu dokumen milik pengadilan lain, jadi tidak bisa diganti atau dihapus tanpa mengosongkan isinya. Admin konten perlu menggantinya dengan LKE milik PN Gunung Sugih sendiri atau menonaktifkan entri ini. Baris ini tidak tampil di website baru (tabel legacy).

_Tidak ada perubahan (dipertahankan)._

**Perlu ditinjau admin:**
- deskripsi: isinya hanya satu tautan Google Sheets dengan label 'LKE Zona Integritas PN Gianyar' (string 'PN Gianyar' muncul 1 kali). Ini dokumen Lembar Kerja Evaluasi (LKE) milik pengadilan lain. Mengganti labelnya menjadi 'PN Gunung Sugih' berarti mengakui dokumen PN Gianyar sebagai milik PN Gunung Sugih, jadi labelnya tidak boleh diganti begitu saja. Menghapus tautan juga akan mengosongkan seluruh isi deskripsi. Saran untuk admin konten: ganti tautan dengan LKE Zona Integritas milik PN Gunung Sugih sendiri bila ada, atau nonaktifkan/hapus entri ini. Catatan: tabel tb_zona_integritas adalah tabel legacy yang tidak dipakai website baru (website baru memakai tabel zona_integritas), jadi entri ini tidak tampil di website baru.
- tb_zona_integritas#9 kolom deskripsi (dicek ulang langsung dari data mentah, 217 byte): isinya hanya <p><a href="https://docs.google.com/spreadsheets/d/1fjJT9i-IpG6uC2-K7S7IOqtm6oc4MVgG/edit?..." target="_blank">LKE Zona Integritas PN Gianyar</a></p> lalu CRLF. String 'PN Gianyar' muncul 1 kali dan 'Gianyar' juga 1 kali, keduanya di teks tautan. Kolom judul tidak memuat nama pengadilan lain. Saya setuju dengan usulan untuk TIDAK membuat perubahan otomatis. Mengganti label menjadi 'PN Gunung Sugih' akan membuat LKE milik PN Gianyar seolah-olah milik PN Gunung Sugih. Menghapus tautan akan mengosongkan seluruh deskripsi. Saran untuk admin konten: ganti tautan dengan LKE Zona Integritas milik PN Gunung Sugih sendiri bila ada, atau nonaktifkan entri ini (sts=0). Baris ini ada di tabel legacy yang tidak dipakai website baru (website baru memakai tabel zona_integritas), jadi tidak tampil di website baru.

<details><summary>Dipertahankan</summary>

- judul 'LKE Zona Integritas' bersifat generik dan tidak menyebut pengadilan lain, jadi tetap dipertahankan.
- Kolom lain (zona_kategori NULL, datepost, user_id, sts) tidak memuat referensi pengadilan lain.

</details>

### tb_zona_integritas #10 — Inovasi Pengadilan (TIDAK tampil di website)

Verifikasi tb_zona_integritas#10: proposal disetujui tanpa edit otomatis. Seluruh deskripsi adalah materi inovasi PN Gianyar: 5x 'Pengadilan Negeri Gianyar', 1x 'PN Gianyar', 4x domain pn-gianyar, 6 tautan Drive, bit.ly, nomor WA 0887-3100-021, dan 5 gambar. Isinya tidak bisa di-swap tanpa mengklaim inovasi pengadilan lain. Kalau dihapus, isinya kosong. Baris ini tidak tampil karena web baru memakai tabel zona_integritas, dan baris id=8 di tabel itu bersih dari Gianyar. Baris ini perlu ditinjau manual oleh admin konten.

_Tidak ada perubahan (dipertahankan)._

**Perlu ditinjau admin:**
- Seluruh isi kolom deskripsi (4.725 byte) adalah daftar inovasi Pengadilan Negeri Gianyar dan bukan inovasi PN Gunung Sugih. Admin konten perlu mengganti isinya dengan inovasi PN Gunung Sugih yang sebenarnya, atau menonaktifkan/menghapus baris ini (sts=1) melalui CMS.
- JegegBagus: virtual assistant WhatsApp milik PN Gianyar dengan nomor 0887-3100-021 (1x). Jangan diganti ke nomor WhatsApp PTSP PN Gunung Sugih, karena layanan JegegBagus bukan milik PN Gunung Sugih.
- e-SIGAP: alamat aplikasi https://www.e-sigap.pn-gianyar.go.id/ dan brosur di Google Drive adalah milik PN Gianyar.
- Ada 3 gambar yang di-hotlink langsung dari https://www.pn-gianyar.go.id/public/images/ (pn--6406cf5da493e.jpg, pn--6406cf71d3f06.png, pn--6406ded511180.jpg), ditambah 2 gambar lokal /public/images/Jegeg%20Bagus.jpeg dan /public/images/eSIGAP.jpeg. Semuanya materi PN Gianyar.
- SI-FIRAL dan e-BERUPAYA: teks menyebut 'PN Gianyar' dan 'Pengadilan Negeri Gianyar' sebagai pencipta inovasi. Tautan brosur Google Drive (6 tautan) juga milik PN Gianyar.
- Formulir Digital Permintaan Barang & ATK: menyebut pegawai Pengadilan Negeri Gianyar (3x). Ada juga tautan https://bit.ly/BUKUPANDU dan tautan Drive 'Penjelasan Data Inovasi' milik PN Gianyar.
- Isi kolom deskripsi sudah dicek ulang (4.725 byte). Hitungannya cocok dengan proposal: 'Pengadilan Negeri Gianyar' 5x, 'PN Gianyar' 1x, 'pn-gianyar' 4x (1 URL e-SIGAP dan 3 gambar hotlink), tautan drive.google.com 6x, bit.ly 1x, nomor 0887-3100-021 1x, dan gambar '/public/images/' 5x. Tidak ada substring yang aman untuk diganti, karena seluruh isinya adalah inovasi milik PN Gianyar. Edit otomatis 'swap' atau 'remove' tidak disetujui.
- Tautan Drive 1W9_P6gf6PMoVz3oQCpGafaYn-uJjsHk4 (brosur e-SIGAP milik PN Gianyar) dipakai ulang sebagai teks 'Brosur' di bagian SI-FIRAL dan e-BERUPAYA, jadi totalnya muncul 3x. Admin perlu ikut menghapus atau mengganti tautan ini saat merevisi isi.
- Baris ini ada di tabel legacy tb_zona_integritas yang tidak dipakai website baru. Model web/app/Models/IntegrityZone.php memakai tabel zona_integritas. Di tabel aktif itu, baris id=8 'Inovasi Pengadilan' tidak memuat referensi Gianyar, sehingga halaman publik tidak terpengaruh. Admin cukup menonaktifkan (sts=0) atau menghapus baris legacy ini lewat CMS, atau mengganti isinya dengan inovasi PN Gunung Sugih yang sebenarnya.

<details><summary>Dipertahankan</summary>

- Kolom judul 'Inovasi Pengadilan' bersifat generik dan tidak menyebut pengadilan lain, jadi tetap dipertahankan.
- Tidak ada substring yang bisa diganti dengan aman. Seluruh isi deskripsi menjelaskan inovasi milik PN Gianyar (JegegBagus, e-SIGAP, SI-FIRAL, e-BERUPAYA, Formulir Digital ATK). Kalau 'Pengadilan Negeri Gianyar' (5x) atau 'PN Gianyar' (1x) diganti menjadi PN Gunung Sugih, website akan keliru mengklaim inovasi tersebut sebagai milik PN Gunung Sugih. Karena itu tidak ada edit 'swap'.
- Tidak ada edit 'remove' per fragmen. Kalau semua materi Gianyar dihapus, deskripsi menjadi kosong, sehingga syarat 'halaman tetap bermakna' tidak terpenuhi. Baris ini juga tidak tampil di website baru (tabel legacy tb_zona_integritas tidak dipakai; aplikasi memakai tabel zona_integritas).

</details>


## Tabel `tb_kategori_zona`

### tb_kategori_zona #1 — AREA I (Area Manajemen Perubahan) (TIDAK tampil di website)

tb_kategori_zona#1 (tidak ditampilkan): edit hapus 1 potongan disetujui. Potongan ini berisi ajakan dan tautan Zona Integritas PN Gianyar (3x pn-gianyar) dan cocok persis 1 kali di nilai mentah kolom deskripsi. Sisanya '<p>AREA I AREA MANAJEMEN PERUBAHAN...</p>' dengan HTML yang valid. nama_kategori 'AREA I' bersih. Tidak ada referensi pengadilan lain yang terlewat.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;br>Untuk Informasi Lebih Lanjut Silahkan Klik Laman dibawah ini :&lt;br>&lt;a data-cke-saved-href="https://www.pn-gianyar.go.id/zona-integritas/3/area-i-manajemen… | _(dihapus)_ |

**Perlu ditinjau admin:**
- Tabel tb_kategori_zona adalah tabel legacy dan tidak ditampilkan di website baru (aplikasi memakai tabel zona_integritas). Jadi prioritas edit ini rendah. Bila admin ingin tetap ada tautan 'informasi lebih lanjut', isi dengan URL halaman Zona Integritas PN Gunung Sugih yang sudah dipastikan ada.
- Baris lain di tabel ini (id 2-8, AREA II-VI, LKE ZI, Inovasi Pengadilan) kemungkinan memuat pola tautan PN Gianyar yang sama. Periksa baris-baris itu secara terpisah.
- Baris ini tidak ditampilkan di website baru. Model web/app/Models/IntegrityZone.php memakai tabel 'zona_integritas' dan komentarnya menyebut tb_kategori_zona sebagai salinan lama yang tidak dipakai. Prioritas edit ini rendah.
- Bila admin ingin mempertahankan tautan 'informasi lebih lanjut', isi dengan URL halaman Zona Integritas PN Gunung Sugih yang sudah dipastikan ada. Jangan memakai URL tebakan.

<details><summary>Dipertahankan</summary>

- Teks 'AREA I AREA MANAJEMEN PERUBAHAN' dan kolom nama_kategori 'AREA I' adalah istilah umum pembangunan Zona Integritas (Area I-VI), bukan identitas pengadilan lain, jadi dipertahankan.
- Span bookmark CKEditor yang tersembunyi (data-cke-bookmark, display:none) tidak dihapus. Itu sisa editor, bukan referensi pengadilan lain, dan di luar cakupan.

</details>

### tb_kategori_zona #2 — AREA II (TIDAK tampil di website)

Disetujui: hapus kalimat 'informasi Lebih Lanjut...' beserta tautan ke halaman ZI Area II PN Gianyar dari kolom deskripsi tb_kategori_zona#2 (ditemukan tepat 1 kali, HTML tetap valid, tidak ada sisa 'gianyar'). Tabel lama ini tidak tampil di website; baris AREA II di zona_integritas sudah bersih.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;br>informasi Lebih Lanjut, Silahkan Klik Laman dibawah ini :&lt;br>&lt;a data-cke-saved-href="https://www.pn-gianyar.go.id/zona-integritas/4/area-ii-manajemen-pen… | _(dihapus)_ |

**Perlu ditinjau admin:**
- Tabel tb_kategori_zona adalah salinan lama dan tidak dipakai aplikasi baru (model IntegrityZone memakai tabel zona_integritas). Perubahan di baris ini tidak terlihat di website. Periksa juga apakah baris AREA II di tabel zona_integritas memuat tautan pn-gianyar.go.id yang sama.
- Bila nanti ada halaman Zona Integritas Area II milik PN Gunung Sugih, admin dapat menambahkan tautan ke halaman tersebut sebagai pengganti tautan PN Gianyar yang dihapus.
- Sudah diperiksa: baris AREA II (id=2) di tabel zona_integritas, yang dipakai aplikasi baru (model IntegrityZone, $table = 'zona_integritas'), tidak memuat 'gianyar'. Jadi tidak perlu tindakan lanjutan di sana untuk tautan ini. Perubahan pada tb_kategori_zona#2 hanya merapikan tabel lama yang tidak tampil di website.

<details><summary>Dipertahankan</summary>

- nama_kategori 'AREA II': a generic Zona Integritas area name with no reference to another court.
- The text 'AREA II MANAJEMEN PENATAAN TATA LAKSANA' in deskripsi: the generic national ZI area name, which applies to all courts.
- The <span data-cke-bookmark="1" ...> element at the end of deskripsi: a leftover CKEditor marker that is hidden (display:none) and has nothing to do with another court's identity. It is outside this cleanup's scope, so it stays.

</details>

### tb_kategori_zona #3 — AREA III (Penataan Manajemen SDM) (TIDAK tampil di website)

Disetujui: hapus kalimat 'Informasi Lebih Lanjut...' beserta tautan ke Zona Integritas PN Gianyar (3 rujukan pn-gianyar.go.id, ditemukan 1 kali) dari deskripsi AREA III di tb_kategori_zona#3. Judul area tetap dan HTML tetap valid. Tabel legacy ini tidak tampil di website baru.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;br>Informasi Lebih Lanjut, Silahkan Klik Laman dibawah ini :&lt;br>&lt;a data-cke-saved-href="https://www.pn-gianyar.go.id/zona-integritas/5/area-iii-penataan-man… | _(dihapus)_ |

**Perlu ditinjau admin:**
- Legacy table tb_kategori_zona is not shown on the new website, which uses table zona_integritas. This cleanup only tidies the data. Check whether table zona_integritas holds the same link to pn-gianyar.go.id.
- If PN Gunung Sugih has its own page for Area III Penataan Manajemen SDM, the content admin can add that link back manually. Do not use a guessed URL.
- Tabel zona_integritas (yang dipakai website baru) sudah diperiksa dan tidak berisi rujukan 'gianyar', jadi tidak perlu tindak lanjut di sana untuk Area III.
- Baris lain di tb_kategori_zona (id 1, 2, 4, 5, 6, 7, 8) memuat kalimat dan tautan PN Gianyar dengan pola yang sama. Baris-baris itu perlu dibersihkan dengan cara yang sama dalam proposal terpisah (di luar cakupan baris id 3).

<details><summary>Dipertahankan</summary>

- nama_kategori 'AREA III': a generic Zona Integritas area name with no reference to another court.
- The CKEditor bookmark span (<span data-cke-bookmark="1" ...> </span>) and the trailing <br></p>: editor leftovers with no court identity, kept so the change stays minimal.

</details>

### tb_kategori_zona #4 — AREA IV (AREA IV PENGUATAN AKUNTABILITAS) (TIDAK tampil di website)

tb_kategori_zona#4 (AREA IV): usulan penghapusan kalimat 'Informasi Lebih Lanjut...' beserta tautan ke ZI Area IV PN Gianyar disetujui. Potongan ditemukan tepat 1 kali dan mencakup semua 3 kemunculan 'gianyar'. HTML tetap valid dan tidak ada rujukan lain yang terlewat. Tabel ini legacy dan tidak tampil di website (aplikasi memakai zona_integritas).

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;br>Informasi Lebih Lanjut, Silahkan Klik Laman dibawah ini :&lt;br>&lt;a data-cke-saved-href="https://www.pn-gianyar.go.id/zona-integritas/6/area-iv-penguatan-aku… | _(dihapus)_ |

**Perlu ditinjau admin:**
- Tabel tb_kategori_zona adalah tabel legacy yang tidak ditampilkan di website baru. Aplikasi baru memakai tabel zona_integritas. Perubahan ini hanya membersihkan data lama. Kalau nanti PN Gunung Sugih punya halaman ZI Area IV sendiri, admin konten bisa menambahkan tautan ke halaman tersebut.
- Tabel tb_kategori_zona adalah salinan lama dan tidak dipakai aplikasi baru. Model App\Models\IntegrityZone memakai tabel zona_integritas, dan di file tersebut tertulis 'tb_kategori_zona adalah salinan lama yang tidak dipakai'. Perubahan ini hanya membersihkan data legacy. Periksa juga baris yang setara (AREA IV) di tabel zona_integritas, karena tabel itulah yang tampil di website.

<details><summary>Dipertahankan</summary>

- nama_kategori 'AREA IV' adalah nama area Zona Integritas yang berlaku nasional. Tidak ada rujukan ke pengadilan lain.
- Teks 'AREA IV PENGUATAN AKUNTABILITAS' adalah nama area ZI yang berlaku nasional, jadi tetap dipakai.
- Span bookmark CKEditor yang tersembunyi (data-cke-bookmark) adalah sisa editor. Isinya tidak menyebut pengadilan lain, jadi dibiarkan agar perubahan tetap minimal.

</details>

### tb_kategori_zona #5 — AREA V (Penguatan Pengawasan) (TIDAK tampil di website)

tb_kategori_zona#5 (AREA V, legacy, tidak tampil di web baru): 1 edit penghapusan disetujui. Kalimat 'Informasi lebih lanjut...' beserta tautan ke halaman ZI Area V milik PN Gianyar dihapus, dan find muncul tepat 1 kali. Judul area tetap ada, HTML tetap valid, dan tidak ada rujukan pengadilan lain yang tersisa di kolom nama_kategori atau deskripsi.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;br>Informasi lebih lanjut, Silahkan Klik Laman dibawah ini :&lt;br>&lt;a data-cke-saved-href="https://www.pn-gianyar.go.id/zona-integritas/7/area-v-penguatan-peng… | _(dihapus)_ |

**Perlu ditinjau admin:**
- Tabel tb_kategori_zona adalah tabel legacy dan TIDAK ditampilkan di website baru (aplikasi baru memakai tabel zona_integritas). Perubahan ini hanya untuk merapikan data.
- Bila nanti PN Gunung Sugih punya halaman resmi Zona Integritas Area V, admin konten bisa menambahkan lagi kalimat 'Informasi lebih lanjut...' dengan tautan ke halaman PNGS tersebut.
- Masalah yang sama (tautan ke www.pn-gianyar.go.id/zona-integritas/...) juga ada di baris tb_kategori_zona id 1, 2, 3, 4, 6, 7 dan 8. Sebaiknya ditangani dengan cara yang sama. Catatan: teks pada id 7 mengandung karakter zero-width tersembunyi setelah 'ini :', jadi string find untuk baris itu harus disesuaikan dengan isi aslinya.
- Tabel tb_kategori_zona adalah tabel legacy dan tidak ditampilkan di website baru, karena aplikasi baru memakai tabel zona_integritas. Perubahan ini hanya untuk merapikan data.
- Sudah dicek: setiap baris tb_kategori_zona id 1 sampai 8 memuat 3 kemunculan 'gianyar' di kolom deskripsi. Baris id 1, 2, 3, 4, 6, 7, dan 8 perlu ditangani dengan cara yang sama, dan string find untuk tiap baris harus dibaca ulang dari nilai mentahnya.

<details><summary>Dipertahankan</summary>

- nama_kategori 'AREA V' dan judul 'AREA V PENGUATAN PENGAWASAN' adalah nama area Zona Integritas yang berlaku umum (pedoman nasional), bukan identitas pengadilan lain, jadi dipertahankan.
- Span bookmark CKEditor yang tersembunyi (data-cke-bookmark) tidak menyebut pengadilan mana pun dan dibiarkan agar HTML di sekitarnya tetap utuh.

</details>

### tb_kategori_zona #6 — AREA VI (Penguatan Kualitas Pelayanan Publik) (TIDAK tampil di website)

tb_kategori_zona#6: edit disetujui. Kalimat 'Informasi Lebih Lanjut...' beserta tautan ZI Area VI PN Gianyar dihapus (ditemukan 1 kali). Judul AREA VI tetap ada dan HTML tetap valid. Tidak ada referensi pengadilan lain yang terlewat. Tabel legacy ini tidak tampil di website, dan zona_integritas bersih dari Gianyar.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;br>Informasi Lebih Lanjut, Silahkan Klik Laman dibawah ini :&lt;br>&lt;a data-cke-saved-href="https://www.pn-gianyar.go.id/zona-integritas/8/area-vi-penguatan-kua… | _(dihapus)_ |

**Perlu ditinjau admin:**
- Tabel tb_kategori_zona adalah salinan lama dan tidak ditampilkan di website baru. Aplikasi web/ memakai tabel zona_integritas (lihat web/app/Models/IntegrityZone.php). Jadi perubahan ini hanya untuk merapikan data. Pastikan baris AREA VI di tabel zona_integritas juga diperiksa, karena kemungkinan ada tautan PN Gianyar yang sama.
- Kalau PN Gunung Sugih sudah punya halaman Area VI Zona Integritas sendiri, admin konten bisa menambahkan tautannya secara manual setelah URL-nya dipastikan benar.
- Koreksi catatan proposal: tabel zona_integritas yang dipakai web/ (web/app/Models/IntegrityZone.php memang ada) sudah diperiksa. Tidak ada baris yang menyebut 'gianyar', termasuk id 6 AREA VI. Jadi tidak perlu tindak lanjut untuk tautan PN Gianyar di tabel itu.
- tb_kategori_zona#6 tidak ditampilkan di website baru karena merupakan tabel legacy. Perubahan ini hanya merapikan data lama.

<details><summary>Dipertahankan</summary>

- nama_kategori 'AREA VI': label area ZI yang umum dipakai semua satker, tidak menyebut pengadilan lain.
- Teks 'AREA VI PENGUATAN KUALITAS PELAYANAN PUBLIK': nama area ZI yang standar secara nasional, tetap dipertahankan.
- <span data-cke-bookmark="1" ...> <br></span>: sisa bookmark CKEditor yang tersembunyi dan tidak menyebut pengadilan lain. Dibiarkan karena di luar cakupan.

</details>

### tb_kategori_zona #7 — LKE ZI (TIDAK tampil di website)

tb_kategori_zona#7 (LKE ZI, legacy, tidak tampil): kedua edit hapus disetujui. Masing-masing string ditemukan tepat 1x. Hasilnya '<p>AREA LKE ZI' + span bookmark + '</p>', tanpa sisa rujukan ke PN Gianyar dan HTML tetap valid.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | hapus | &lt;br>&lt;a data-cke-saved-href="https://www.pn-gianyar.go.id/zona-integritas/9/lke-zi" href="https://www.pn-gianyar.go.id/zona-integritas/9/lke-zi">https://www.p… | _(dihapus)_ |
| deskripsi | hapus | &lt;br>Informasi Lebih Lanjut, Silahkan Klik Laman dibawah ini : | _(dihapus)_ |

**Perlu ditinjau admin:**
- Tabel tb_kategori_zona adalah tabel legacy dan tidak ditampilkan di website baru (website baru memakai tabel zona_integritas). Jika PN Gunung Sugih punya halaman atau dokumen LKE ZI sendiri, admin konten dapat menambahkan tautan resmi PN Gunung Sugih secara manual. Jangan menebak URL-nya.
- Catatan: baris 1-6 dan 8 di tabel yang sama juga menautkan ke www.pn-gianyar.go.id/zona-integritas/... dan perlu dibersihkan dengan pola yang sama.
- Tabel tb_kategori_zona adalah tabel legacy dan tidak ditampilkan di website baru (website baru memakai tabel zona_integritas). Jika PN Gunung Sugih memiliki halaman atau dokumen LKE ZI resmi, admin konten dapat menambahkan tautannya secara manual. Jangan menebak URL-nya.
- Baris 1-6 dan 8 di tb_kategori_zona (AREA I s.d. AREA VI, Inovasi Pengadilan) masing-masing juga memuat 3 rujukan ke pn-gianyar dan perlu dibersihkan dengan pola yang sama.
- Setelah edit, deskripsi masih menyisakan 7 karakter zero-width space (U+200B) dan span bookmark CKEditor yang tidak terlihat. Keduanya tidak berbahaya, tetapi boleh dirapikan lewat editor bila diinginkan.

<details><summary>Dipertahankan</summary>

- nama_kategori 'LKE ZI' is a generic Zona Integritas term with no court identity; keep.
- The trailing CKEditor bookmark <span data-cke-bookmark="1" style="display: none;" wfd-invisible="true"> <br></span> and the wrapping <p>...</p> hold no reference to another court; keep (outside scope).

</details>

### tb_kategori_zona #8 — Inovasi Pengadilan (TIDAK tampil di website)

tb_kategori_zona#8 'Inovasi Pengadilan' (legacy table, not displayed): both edits approved. The raw deskripsi (407 bytes) has exactly 3 occurrences of 'gianyar': 2 href attributes with the '/10/' URL and 1 visible link text. All 3 are replaced with https://www.pn-gunungsugih.go.id. nama_kategori is clean, and the CKEditor bookmark span has no other-court reference. No references were missed.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| deskripsi | ganti | https://www.pn-gianyar.go.id/zona-integritas/10/inovasi-pengadilan | https://www.pn-gunungsugih.go.id |
| deskripsi | ganti | https://www.pn-gianyar.go.id/zona-integritas/inovasi-pengadilan | https://www.pn-gunungsugih.go.id |

**Perlu ditinjau admin:**
- Admin konten: tautan diganti ke beranda https://www.pn-gunungsugih.go.id karena alamat halaman Inovasi Pengadilan milik PN Gunung Sugih belum terverifikasi. Bila halaman inovasi PN Gunung Sugih sudah tersedia (mis. di menu Reformasi Birokrasi > Zona Integritas), ganti tautan ke alamat halaman tersebut.
- Tabel tb_kategori_zona adalah tabel legacy dan tidak ditampilkan di website baru (aplikasi memakai tabel zona_integritas). Perubahan ini hanya untuk kebersihan data.
- Admin konten: tautan 'Laman dibawah ini' sekarang mengarah ke beranda https://www.pn-gunungsugih.go.id karena alamat halaman Inovasi Pengadilan milik PN Gunung Sugih belum terverifikasi. Bila halaman inovasi PN Gunung Sugih sudah tersedia, ganti tautan (href, data-cke-saved-href, dan teks tautan) ke alamat halaman tersebut.

<details><summary>Dipertahankan</summary>

- nama_kategori 'Inovasi Pengadilan' and the text 'Inovasi Pengadilan<br>Informasi Lebih Lanjut, Silahkan Klik Laman dibawah ini :' are generic and contain no other court's identity.
- The CKEditor bookmark <span data-cke-bookmark="1" ...> contains no other-court reference and is left as is.

</details>


## Tabel `menu_navigasi`

### menu_navigasi #88 — Denda Tilang (submenu dari "Pengumuman", id 87) (tampil di website)

menu_navigasi#88 (Denda Tilang, submenu dari Pengumuman id 87, tampil di navbar): edit disetujui. Kolom menu_external_link diganti dari SIPP PN Gedong Tataan (beserta token filter terenkripsinya) menjadi https://sipp.pn-gunungsugih.go.id/list_perkara. Find muncul tepat 1 kali. Kolom lain (menu_name, menu_slug, new_tab=1) tidak menyebut pengadilan lain. Filter khusus tilang perlu diatur manual oleh admin.

| Kolom | Jenis | Teks lama | Teks baru |
|---|---|---|---|
| menu_external_link | ganti | sipp.pn-gedongtataan.go.id/list_perkara/type/UHJqd1B4MWdwdFkvZWF0M2NMWE1hV0JZTXhPZWpibktaam1GQTJ5bWd6R3BLTGlLVHdDTWtBZVA2R1NCU09aSUI5Sm1qN0JKT0dZWkc5b1F0eUZu… | sipp.pn-gunungsugih.go.id/list_perkara |

**Perlu ditinjau admin:**
- Tautan baru membuka daftar semua perkara di SIPP PN Gunung Sugih, belum disaring khusus perkara tilang. Admin dapat membuka SIPP PNGS, memilih filter jenis perkara Tilang, lalu menyalin URL '/list_perkara/type/...' milik SIPP PNGS ke menu ini bila diperlukan.
- Tautan baru membuka daftar semua perkara di SIPP PN Gunung Sugih, belum disaring khusus perkara tilang. Bila ingin langsung ke perkara tilang, admin dapat membuka SIPP PNGS, memilih filter jenis perkara Tilang, lalu menyalin URL '/list_perkara/type/...' dari SIPP PNGS ke kolom tautan menu ini.

<details><summary>Dipertahankan</summary>

- menu_name 'Denda Tilang', menu_slug 'layanan-publik/denda-tilang', dan kolom lain tidak menyebut pengadilan lain, jadi tetap dipertahankan.
- Scheme 'https://' dan new_tab=1 tetap dipertahankan.

</details>

