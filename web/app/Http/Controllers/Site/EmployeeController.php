<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Enums\RoleModelType;
use App\Http\Controllers\Controller;
use App\Http\Controllers\Site\Concerns\RendersNotFound;
use App\Http\Resources\Site\EmployeeResource;
use App\Models\Employee;
use App\Models\EmployeeCategory;
use Inertia\Inertia;
use Inertia\Response;

/** Profil hakim & pegawai, role model, dan agen perubahan. */
class EmployeeController extends Controller
{
    use RendersNotFound;

    private const COLUMNS = ['id_pegawai', 'nama', 'gol', 'jabatan', 'kategori_pegawai', 'img', 'sort'];

    public function index(): Response
    {
        return $this->renderDirectory(null);
    }

    public function category(int $category): Response
    {
        $model = EmployeeCategory::query()->find($category, ['id', 'title']);
        if ($model === null) {
            $this->notFound('Kategori pegawai tidak ditemukan');
        }

        return $this->renderDirectory($model);
    }

    public function roleModels(): Response
    {
        return $this->renderProfiles(RoleModelType::RoleModel, 'Profil Role Model', 'Pegawai teladan yang menjadi panutan integritas dan pelayanan di Pengadilan Negeri Gunung Sugih.');
    }

    public function changeAgents(): Response
    {
        return $this->renderProfiles(RoleModelType::AgenPerubahan, 'Profil Agen Perubahan', 'Pegawai penggerak perubahan budaya kerja menuju Wilayah Bebas dari Korupsi dan Wilayah Birokrasi Bersih dan Melayani.');
    }

    private function renderDirectory(?EmployeeCategory $active): Response
    {
        $categories = EmployeeCategory::query()
            ->ordered()
            ->withCount('employees')
            ->get(['id', 'title'])
            ->filter(static fn (EmployeeCategory $category): bool => $category->employees_count > 0)
            ->values();

        $employees = Employee::query()
            ->when($active !== null, static fn ($query) => $query->where('kategori_pegawai', $active->id))
            ->with('category:id,title')
            ->ordered()
            ->get(self::COLUMNS);

        return Inertia::render('site/employees/index', [
            'employees' => EmployeeResource::collection($employees)->resolve(),
            'categories' => $categories->map(static fn (EmployeeCategory $category): array => [
                'id' => $category->id,
                'title' => $category->title,
                'count' => $category->employees_count,
                'url' => route('employees.category', ['category' => $category->id], false),
            ])->all(),
            'activeCategory' => $active === null ? null : ['id' => $active->id, 'title' => $active->title],
        ]);
    }

    private function renderProfiles(RoleModelType $type, string $title, string $description): Response
    {
        $employees = Employee::query()
            ->where('rolemodel', $type->value)
            ->with('category:id,title')
            ->ordered()
            ->get([...self::COLUMNS, 'deskripsi', 'visimisi']);

        return Inertia::render('site/employees/profiles', [
            'title' => $title,
            'description' => $description,
            'employees' => EmployeeResource::collection($employees)->resolve(),
            'links' => [
                ['label' => 'Profil Role Model', 'url' => route('employees.role-models', [], false), 'active' => $type === RoleModelType::RoleModel],
                ['label' => 'Profil Agen Perubahan', 'url' => route('employees.change-agents', [], false), 'active' => $type === RoleModelType::AgenPerubahan],
            ],
        ]);
    }
}
