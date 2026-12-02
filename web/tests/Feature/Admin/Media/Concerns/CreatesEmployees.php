<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Media\Concerns;

use App\Models\Employee;
use App\Models\EmployeeCategory;

/** Pembuat data pegawai & kategori untuk test (dibatalkan otomatis oleh DatabaseTransactions). */
trait CreatesEmployees
{
    protected function makeCategory(string $title, ?int $sort = null): EmployeeCategory
    {
        return EmployeeCategory::query()->create(['title' => $title.' '.uniqid(), 'sort' => $sort]);
    }

    /** @param array<string, mixed> $attributes */
    protected function makeEmployee(array $attributes = []): Employee
    {
        return Employee::query()->create([
            'nama' => 'Pegawai Uji',
            'nip' => '198001012005011001',
            'gol' => 'III/a',
            'jabatan' => 'Staf',
            'rolemodel' => 0,
            'sort' => 1,
            ...$attributes,
        ]);
    }
}
