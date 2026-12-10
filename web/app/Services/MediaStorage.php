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

    /** Sisi terpanjang gambar setelah dikonversi (px). Foto lebih besar diperkecil proporsional. */
    private const MAX_DIMENSION = 2560;

    /** Kualitas WebP hasil konversi (0-100). */
    private const WEBP_QUALITY = 88;

    /** Panjang maksimal nama file (kolom legacy umumnya varchar(100)). */
    private const MAX_NAME = 100;

    public function store(UploadedFile $file, string $folder, ?string $prefix = null): string
    {
        $folder = trim($folder, '/');
        $extension = $this->safeExtension($file, $folder);
        $base = $prefix !== null && $prefix !== '' ? Str::limit(Str::slug($prefix), 40, '').'-' : '';
        $stem = $base.Str::lower((string) Str::ulid());

        $webp = $this->toWebp($file, $folder, $extension);
        if ($webp !== null) {
            Storage::disk(self::DISK)->put($folder.'/'.$stem.'.webp', $webp);

            return $stem.'.webp';
        }

        $name = $stem.'.'.$extension;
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

    /**
     * Konversi foto JPG/PNG/WebP ke WebP (diperkecil bila lebih dari MAX_DIMENSION) agar website ringan.
     * Hanya untuk folder yang mengizinkan webp. GIF tidak dikonversi (bisa animasi). Mengembalikan null
     * (simpan file asli) bila GD tanpa dukungan WebP, gambar gagal dibaca, atau hasilnya tidak lebih kecil.
     */
    private function toWebp(UploadedFile $file, string $folder, string $extension): ?string
    {
        if (! in_array($extension, ['jpg', 'png', 'webp'], true)
            || ! in_array('webp', self::ALLOWED[$folder] ?? self::IMAGES, true)
            || ! function_exists('imagewebp')) {
            return null;
        }

        try {
            $contents = (string) file_get_contents($file->getRealPath());
            $source = @imagecreatefromstring($contents);
            if ($source === false) {
                return null;
            }

            if ($extension === 'jpg' && function_exists('exif_read_data')) {
                $source = $this->applyExifOrientation($source, $file->getRealPath());
            }

            $width = imagesx($source);
            $height = imagesy($source);
            $scale = min(1, self::MAX_DIMENSION / max($width, $height));
            $image = $source;
            if ($scale < 1) {
                $image = imagescale($source, max(1, (int) round($width * $scale)), max(1, (int) round($height * $scale)), IMG_BICUBIC);
                imagedestroy($source);
                if ($image === false) {
                    return null;
                }
            }

            imagepalettetotruecolor($image);
            imagealphablending($image, false);
            imagesavealpha($image, true);

            ob_start();
            $ok = imagewebp($image, null, self::WEBP_QUALITY);
            $webp = (string) ob_get_clean();
            imagedestroy($image);

            if (! $ok || $webp === '' || ($scale >= 1 && strlen($webp) >= strlen($contents))) {
                return null;
            }

            return $webp;
        } catch (\Throwable) {
            return null;
        }
    }

    /** Putar foto JPG sesuai tag EXIF Orientation (foto HP sering tersimpan miring). */
    private function applyExifOrientation(\GdImage $image, string $path): \GdImage
    {
        $exif = @exif_read_data($path);
        $angle = match ((int) ($exif['Orientation'] ?? 1)) {
            3 => 180,
            6 => -90,
            8 => 90,
            default => 0,
        };
        if ($angle === 0) {
            return $image;
        }
        $rotated = imagerotate($image, $angle, 0);
        if ($rotated === false) {
            return $image;
        }
        imagedestroy($image);

        return $rotated;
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
