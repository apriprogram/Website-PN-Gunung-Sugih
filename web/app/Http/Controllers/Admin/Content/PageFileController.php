<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Content;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Content\PageFileRequest;
use App\Models\Page;
use App\Models\PageFile;
use App\Services\ActivityLogger;
use App\Services\PageService;
use Illuminate\Http\RedirectResponse;

/** Lampiran dokumen halaman (`tb_files`). Hapus = hapus baris saja; file di server media tetap (arsip). */
class PageFileController extends Controller
{
    public function __construct(private readonly PageService $pages) {}

    public function store(PageFileRequest $request, Page $page): RedirectResponse
    {
        $records = $this->pages->attachFiles($page, $request->uploadedFiles());

        foreach ($records as $file) {
            ActivityLogger::log('files', $file->id_files, "unggah lampiran halaman {$page->judul}: {$file->nm_files}");
        }

        return back()->with('success', $records->count() > 1
            ? "{$records->count()} lampiran berhasil diunggah."
            : 'Lampiran berhasil diunggah.');
    }

    public function destroy(Page $page, PageFile $file): RedirectResponse
    {
        $name = $file->nm_files;
        $file->delete();

        ActivityLogger::log('files', $file->id_files, "hapus lampiran halaman {$page->judul}: {$name}");

        return back()->with('success', 'Lampiran berhasil dihapus.');
    }
}
