<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Media;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Media\EmployeeCategoryRequest;
use App\Http\Resources\Admin\EmployeeCategoryResource;
use App\Models\EmployeeCategory;
use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\ValidationException;

/** Kategori pegawai (`kategori_pegawai`), dikelola lewat modal di halaman Pegawai. */
class EmployeeCategoryController extends Controller
{
    /** JSON daftar kategori + jumlah pegawai. */
    public function index(): AnonymousResourceCollection
    {
        return EmployeeCategoryResource::collection(
            EmployeeCategory::query()->withCount('employees')->ordered()->get(),
        );
    }

    public function store(EmployeeCategoryRequest $request): RedirectResponse
    {
        $category = EmployeeCategory::query()->create([
            'title' => trim((string) $request->validated('title')),
            'sort' => $request->validated('sort') ?? $this->nextSort(),
        ]);

        ActivityLogger::log('kategori_pegawai', $category->id, "tambah kategori pegawai: {$category->title}");

        return back()->with('success', 'Kategori pegawai berhasil ditambahkan.');
    }

    /** Urutan kosong = pindahkan ke urutan terakhir (sama seperti saat tambah). */
    public function update(EmployeeCategoryRequest $request, EmployeeCategory $employeeCategory): RedirectResponse
    {
        $employeeCategory->update([
            'title' => trim((string) $request->validated('title')),
            'sort' => $request->validated('sort') ?? $this->nextSort($employeeCategory->id),
        ]);

        ActivityLogger::log('kategori_pegawai', $employeeCategory->id, "ubah kategori pegawai: {$employeeCategory->title}");

        return back()->with('success', 'Kategori pegawai berhasil diperbarui.');
    }

    /** Kategori yang masih dipakai pegawai tidak boleh dihapus. */
    public function destroy(EmployeeCategory $employeeCategory): RedirectResponse
    {
        $used = $employeeCategory->employees()->count();
        if ($used > 0) {
            throw ValidationException::withMessages([
                'category' => "Kategori \"{$employeeCategory->title}\" masih dipakai oleh {$used} pegawai. Pindahkan pegawai tersebut ke kategori lain terlebih dahulu.",
            ]);
        }

        $title = $employeeCategory->title;
        $employeeCategory->delete();

        ActivityLogger::log('kategori_pegawai', $employeeCategory->id, "hapus kategori pegawai: {$title}");

        return back()->with('success', 'Kategori pegawai berhasil dihapus.');
    }

    /** Urutan setelah kategori terakhir (tanpa menghitung kategori `$exceptId` sendiri). Kolom tinyint: maks. 127. */
    private function nextSort(?int $exceptId = null): int
    {
        $max = EmployeeCategory::query()
            ->when($exceptId !== null, static fn ($query) => $query->whereKeyNot($exceptId))
            ->max('sort');

        return min((int) $max + 1, 127);
    }
}
