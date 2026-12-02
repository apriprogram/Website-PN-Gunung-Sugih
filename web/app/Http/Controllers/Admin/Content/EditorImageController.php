<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Content;

use App\Http\Controllers\Controller;
use App\Services\MediaStorage;
use App\Support\MediaUrl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Unggah gambar dari editor isi (berita, pengumuman, halaman). Disimpan di folder media `terkini`
 * lewat MediaStorage (ekstensi dicek dari isi file); balasan mengikuti format uploader Jodit.
 */
final class EditorImageController extends Controller
{
    private const FOLDER = 'terkini';

    public function __invoke(Request $request, MediaStorage $storage): JsonResponse
    {
        $validated = $request->validate(
            ['files' => ['required', 'array', 'max:10'], 'files.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:4096']],
            [],
            ['files' => 'foto', 'files.*' => 'foto'],
        );

        $urls = [];
        foreach ($validated['files'] as $file) {
            $name = $storage->store($file, self::FOLDER, 'konten');
            $urls[] = (string) MediaUrl::for($name, self::FOLDER);
        }

        return response()->json([
            'success' => true,
            'time' => now()->toIso8601String(),
            'data' => ['files' => $urls, 'isImages' => array_fill(0, count($urls), true), 'baseurl' => '', 'messages' => [], 'code' => 220],
        ]);
    }
}
