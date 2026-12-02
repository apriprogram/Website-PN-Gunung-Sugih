<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Menyimpan upload ke server media (disk `media`). Kolom database hanya menyimpan nama file.
 *
 * Folder: terkini (gambar berita), publikasi (lampiran pengumuman), dokumen (lampiran halaman),
 * pegawai, slideshow, galeri, users.
 *
 * Keamanan: folder media dilayani langsung oleh web server, jadi ekstensi file TIDAK pernah diambil
 * mentah dari nama file kiriman pengguna. Gambar memakai ekstensi hasil deteksi isi file; dokumen
 * memakai ekstensi asli hanya bila ada di daftar izin folder. Ekstensi yang bisa dieksekusi/ditafsirkan
 * browser (php, phtml, html, svg, js, …) tidak pernah lolos.
 *
 * Kebijakan arsip: file lama TIDAK dihapus saat data diganti/dihapus (sama dengan CMS lama).
 * Gunakan `delete()` hanya untuk file yang baru diunggah lalu gagal disimpan.
 */
final class MediaStorage
{
    public const DISK = 'media';

    private const IMAGES = ['jpg', 'png', 'webp', 'gif'];

    private const DOCUMENTS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', 'jpg', 'png'];

    /** @var array<string, list<string>> ekstensi yang diizinkan per folder */
    private const ALLOWED = [
        'terkini' => self::IMAGES,
        'pegawai' => self::IMAGES,
        'slideshow' => self::IMAGES,
        'galeri' => self::IMAGES,
        'users' => self::IMAGES,
        'publikasi' => ['pdf', 'zip', 'rar', 'jpg', 'png', 'webp'],
        'dokumen' => self::DOCUMENTS,
    ];

    /** Panjang maksimal nama file (kolom legacy umumnya varchar(100)). */
    private const MAX_NAME = 100;

    public function store(UploadedFile $file, string $folder, ?string $prefix = null): string
    {
        $folder = trim($folder, '/');
        $extension = $this->safeExtension($file, $folder);
        $base = $prefix !== null && $prefix !== '' ? Str::limit(Str::slug($prefix), 40, '').'-' : '';
        $name = $base.Str::lower((string) Str::ulid()).'.'.$extension;

        Storage::disk(self::DISK)->putFileAs($folder, $file, $name);

        return $name;
    }

    /** Simpan dengan nama asli yang dirapikan (untuk dokumen agar mudah dikenali saat diunduh). */
    public function storeWithOriginalName(UploadedFile $file, string $folder): string
    {
        $folder = trim($folder, '/');
        $extension = $this->safeExtension($file, $folder);
        $stem = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'dokumen';
        $suffix = '-'.Str::lower(Str::random(6)).'.'.$extension;
        $name = Str::limit($stem, self::MAX_NAME - strlen($suffix), '').$suffix;

        Storage::disk(self::DISK)->putFileAs($folder, $file, $name);

        return $name;
    }

    public function delete(string $folder, ?string $filename): void
    {
        if ($filename === null || $filename === '') {
            return;
        }

        Storage::disk(self::DISK)->delete(trim($folder, '/').'/'.basename($filename));
    }

    public function exists(string $folder, ?string $filename): bool
    {
        if ($filename === null || trim($filename) === '') {
            return false;
        }

        return Storage::disk(self::DISK)->exists(trim($folder, '/').'/'.basename($filename));
    }

    /**
     * Gambar: ekstensi dari deteksi isi (MIME). Dokumen: ekstensi asli bila diizinkan folder,
     * jika tidak, ekstensi hasil deteksi isi bila diizinkan. Selain itu ditolak.
     *
     * @throws ValidationException
     */
    private function safeExtension(UploadedFile $file, string $folder): string
    {
        $allowed = self::ALLOWED[$folder] ?? self::IMAGES;
        $guessed = $this->normalize((string) $file->guessExtension());
        $client = $this->normalize($file->getClientOriginalExtension());

        $imagesOnly = $allowed === self::IMAGES;
        $candidates = $imagesOnly ? [$guessed] : [$client, $guessed];

        foreach ($candidates as $extension) {
            if ($extension !== '' && in_array($extension, $allowed, true)) {
                return $extension;
            }
        }

        throw ValidationException::withMessages([
            'file' => 'Jenis file tidak diizinkan. Gunakan: '.implode(', ', array_unique($allowed)).'.',
        ]);
    }

    private function normalize(string $extension): string
    {
        $extension = strtolower(trim($extension));

        return match ($extension) {
            'jpeg', 'jpe', 'jfif' => 'jpg',
            default => $extension,
        };
    }
}
