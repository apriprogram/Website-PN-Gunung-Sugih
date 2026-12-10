<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\PublishStatus;
use App\Support\ContentHtml;
use App\Support\LegacyText;
use App\Models\Post;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Throwable;

/**
 * Menyimpan berita/artikel dan pengumuman (`tb_post`).
 *
 * - Slug dibuat SlugGenerator saat tambah; saat ubah slug lama dipertahankan (kecuali kosong) agar tautan tidak putus.
 * - Gambar berita → `uploads/terkini` (nama acak berawalan judul); lampiran pengumuman → `uploads/publikasi`
 *   (nama asli dirapikan). Nama file saja yang disimpan di kolom `image`; file lama tidak dihapus (arsip).
 * - `author` = pengguna yang terakhir menyimpan dan `last_update` = waktu simpan (sama dengan CMS lama).
 */
final class PostService
{
    public function __construct(
        private readonly MediaStorage $media,
        private readonly SlugGenerator $slugs,
    ) {}

    /** @param array<string, mixed> $data Data tervalidasi tanpa berkas. */
    public function create(array $data, ?UploadedFile $file, int $authorId): Post
    {
        $post = new Post($this->attributes($data));
        $post->title_slug = $this->slugs->forPost($post->title);
        $post->author = $authorId;
        $post->hits = 0;

        return $this->save($post, $file);
    }

    /** @param array<string, mixed> $data Data tervalidasi tanpa berkas. */
    public function update(Post $post, array $data, ?UploadedFile $file, int $authorId): Post
    {
        $attributes = $this->attributes($data);

        // Tanggal tayang tidak berubah → pertahankan jam aslinya.
        if ($post->date_post !== null && $post->date_post->isSameDay($attributes['date_post'])) {
            unset($attributes['date_post']);
        }

        $post->fill($attributes);
        if (trim((string) $post->title_slug) === '') {
            $post->title_slug = $this->slugs->forPost($post->title, $post->id_post);
        }
        $post->author = $authorId;

        return $this->save($post, $file);
    }

    public function toggleStatus(Post $post): Post
    {
        $post->status = (int) $post->status === PublishStatus::Publish->value
            ? PublishStatus::Draft->value
            : PublishStatus::Publish->value;
        $post->last_update = Carbon::now();
        $post->save();

        return $post;
    }

    private function save(Post $post, ?UploadedFile $file): Post
    {
        $stored = null;
        if ($file !== null) {
            $stored = $post->isNews()
                ? $this->media->store($file, 'terkini', Str::limit($post->title, 60, ''))
                : $this->media->storeWithOriginalName($file, 'publikasi');
            $post->image = $stored;
        }

        $post->last_update = Carbon::now();

        try {
            $post->save();
        } catch (Throwable $exception) {
            // Hanya file yang baru diunggah pada permintaan ini yang dibersihkan.
            if ($stored !== null) {
                $this->media->delete($post->mediaFolder(), $stored);
            }

            throw $exception;
        }

        return $post;
    }

    /**
     * @param array<string, mixed> $data
     * @return array{title: string, kategori: int, date_post: Carbon, status: int, deskripsi_seo: ?string, deskripsi: string}
     */
    private function attributes(array $data): array
    {
        return [
            'title' => trim((string) $data['title']),
            'kategori' => (int) $data['kategori'],
            'date_post' => Carbon::parse((string) $data['date_post'])->startOfDay(),
            'status' => filter_var($data['status'], FILTER_VALIDATE_BOOLEAN)
                ? PublishStatus::Publish->value
                : PublishStatus::Draft->value,
            // Ringkasan SEO selalu dibuat otomatis dari judul + isi (tidak diisi manual di form).
            'deskripsi_seo' => LegacyText::transliterate(ContentHtml::seoSummary((string) $data['title'], (string) $data['deskripsi'], 200), LegacyText::LATIN1) ?: null,
            'deskripsi' => (string) $data['deskripsi'],
        ];
    }
}
