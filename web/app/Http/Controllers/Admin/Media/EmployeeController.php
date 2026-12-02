<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Media;

use App\Enums\RoleModelType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Media\EmployeeReorderRequest;
use App\Http\Requests\Admin\Media\EmployeeRequest;
use App\Http\Resources\Admin\EmployeeCategoryResource;
use App\Http\Resources\Admin\EmployeeResource;
use App\Models\Employee;
use App\Models\EmployeeCategory;
use App\Services\ActivityLogger;
use App\Services\EmployeeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Data pegawai (`pegawai`): tabel + filter, modal detail, form dengan foto, dan atur urutan per kategori. */
class EmployeeController extends Controller
{
    /** Kolom yang dibutuhkan tabel (tanpa deskripsi & visi misi yang panjang). */
    private const LIST_COLUMNS = ['id_pegawai', 'nama', 'nip', 'gol', 'jabatan', 'kategori_pegawai', 'img', 'sort', 'rolemodel'];

    public function __construct(private readonly EmployeeService $employees)
    {
    }

    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'category' => (string) $request->query('category', ''),
            'role' => (string) $request->query('role', ''),
        ];

        $categoryId = ctype_digit($filters['category']) ? (int) $filters['category'] : null;
        $role = ctype_digit($filters['role']) ? RoleModelType::tryFrom((int) $filters['role']) : null;

        $employees = Employee::query()
            ->select(self::LIST_COLUMNS)
            ->with('category:id,title')
            ->search($filters['q'])
            ->when($categoryId !== null, static fn ($q) => $q->where('kategori_pegawai', $categoryId))
            ->when($role !== null, static fn ($q) => $q->where('rolemodel', $role?->value))
            // Kelompokkan per kategori (mengikuti urutan kategori), lalu urutan pegawai.
            ->orderBy(EmployeeCategory::query()->select('sort')->whereColumn('kategori_pegawai.id', 'pegawai.kategori_pegawai'))
            ->orderBy('kategori_pegawai')
            ->ordered()
            ->paginate(15)
            ->withQueryString();

        $categories = EmployeeCategory::query()->withCount('employees')->ordered()->get();

        return Inertia::render('admin/media/employees/index', [
            'employees' => EmployeeResource::collection($employees),
            'filters' => $filters,
            'categories' => EmployeeCategoryResource::collection($categories)->resolve(),
            'roleModelOptions' => RoleModelType::options(),
            'counts' => [
                'all' => Employee::query()->count(),
                RoleModelType::RoleModel->value => Employee::query()->where('rolemodel', RoleModelType::RoleModel->value)->count(),
                RoleModelType::AgenPerubahan->value => Employee::query()->where('rolemodel', RoleModelType::AgenPerubahan->value)->count(),
            ],
            // Daftar lengkap satu kategori untuk mode "Atur urutan" (hanya saat filter kategori aktif).
            'sortable' => $categoryId === null ? null : EmployeeResource::collection(
                Employee::query()
                    ->select(self::LIST_COLUMNS)
                    ->where('kategori_pegawai', $categoryId)
                    ->ordered()
                    ->get(),
            )->resolve(),
        ]);
    }

    public function show(Employee $employee): EmployeeResource
    {
        return EmployeeResource::make($employee->load('category:id,title'));
    }

    public function create(Request $request): Response
    {
        $categoryId = $request->query('category');

        return Inertia::render('admin/media/employees/form', [
            'employee' => null,
            'defaultCategoryId' => is_string($categoryId) && ctype_digit($categoryId) ? (int) $categoryId : null,
            ...$this->formOptions(),
        ]);
    }

    public function store(EmployeeRequest $request): RedirectResponse
    {
        $employee = $this->employees->create($request->safe()->except('photo'), $request->file('photo'));

        ActivityLogger::log('pegawai', $employee->id_pegawai, "tambah pegawai: {$employee->nama}");

        return to_route('admin.employees.index')->with('success', 'Pegawai berhasil ditambahkan.');
    }

    public function edit(Employee $employee): Response
    {
        return Inertia::render('admin/media/employees/form', [
            'employee' => EmployeeResource::make($employee->load('category:id,title'))->resolve(),
            'defaultCategoryId' => null,
            ...$this->formOptions(),
        ]);
    }

    public function update(EmployeeRequest $request, Employee $employee): RedirectResponse
    {
        $this->employees->update($employee, $request->safe()->except('photo'), $request->file('photo'));

        ActivityLogger::log('pegawai', $employee->id_pegawai, "ubah pegawai: {$employee->nama}");

        return to_route('admin.employees.index')->with('success', 'Data pegawai berhasil diperbarui.');
    }

    public function reorder(EmployeeReorderRequest $request): RedirectResponse
    {
        $category = EmployeeCategory::query()->findOrFail($request->categoryId());
        $total = $this->employees->reorder($category->id, $request->ids());

        ActivityLogger::log('pegawai', 0, "urutkan pegawai kategori {$category->title} ({$total} pegawai)");

        return back()->with('success', 'Urutan pegawai berhasil disimpan.');
    }

    public function destroy(Employee $employee): RedirectResponse
    {
        $name = $employee->nama;
        $employee->delete();

        ActivityLogger::log('pegawai', $employee->id_pegawai, "hapus pegawai: {$name}");

        return back()->with('success', 'Pegawai berhasil dihapus.');
    }

    /** @return array<string, mixed> */
    private function formOptions(): array
    {
        return [
            'categoryOptions' => EmployeeCategory::query()
                ->ordered()
                ->get(['id', 'title'])
                ->map(static fn (EmployeeCategory $category): array => ['value' => $category->id, 'label' => (string) $category->title])
                ->all(),
            'roleModelOptions' => RoleModelType::options(),
        ];
    }
}
