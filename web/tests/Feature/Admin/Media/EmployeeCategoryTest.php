<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Media;

use App\Models\EmployeeCategory;
use Tests\Feature\Admin\Media\Concerns\CreatesEmployees;
use Tests\TestCase;

class EmployeeCategoryTest extends TestCase
{
    use CreatesEmployees;

    public function test_index_returns_json_with_employee_counts(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Sekretaris Uji');
        $this->makeEmployee(['kategori_pegawai' => $category->id]);
        $this->makeEmployee(['kategori_pegawai' => $category->id]);

        $response = $this->getJson(route('admin.employee-categories.index'))->assertOk();

        $row = collect($response->json('data'))->firstWhere('id', $category->id);
        $this->assertNotNull($row);
        $this->assertSame($category->title, $row['title']);
        $this->assertSame(2, $row['employeesCount']);
    }

    public function test_store_and_validation(): void
    {
        $this->actingAsAdmin();
        $title = 'Kategori Baru '.uniqid();

        $this->from(route('admin.employees.index'))
            ->post(route('admin.employee-categories.store'), ['title' => $title, 'sort' => 5])
            ->assertRedirect(route('admin.employees.index'))
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('kategori_pegawai', ['title' => $title, 'sort' => 5]);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'kategori_pegawai']);

        $this->post(route('admin.employee-categories.store'), ['title' => $title])->assertSessionHasErrors(['title']);
        $this->post(route('admin.employee-categories.store'), ['title' => '', 'sort' => 300])->assertSessionHasErrors(['title', 'sort']);
    }

    public function test_update(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Lama', 3);

        $this->put(route('admin.employee-categories.update', $category), ['title' => 'Nama Kategori Diubah '.$category->id, 'sort' => 1])
            ->assertSessionHasNoErrors();

        $category->refresh();
        $this->assertSame('Nama Kategori Diubah '.$category->id, $category->title);
        $this->assertSame(1, $category->sort);
    }

    public function test_destroy_unused_category(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Tidak Dipakai');

        $this->delete(route('admin.employee-categories.destroy', $category))->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('kategori_pegawai', ['id' => $category->id]);
    }

    public function test_category_in_use_cannot_be_deleted(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Masih Dipakai');
        $this->makeEmployee(['kategori_pegawai' => $category->id]);

        $this->from(route('admin.employees.index'))
            ->delete(route('admin.employee-categories.destroy', $category))
            ->assertRedirect(route('admin.employees.index'))
            ->assertSessionHasErrors(['category']);

        $this->assertNotNull(EmployeeCategory::query()->find($category->id));
    }

    public function test_title_outside_latin1_gets_validation_error_before_unique_check(): void
    {
        $this->actingAsAdmin();

        // Tanpa `bail`, rule unique akan membandingkan emoji dengan kolom latin1 dan memicu SQL error.
        $this->post(route('admin.employee-categories.store'), ['title' => 'Hakim 😀'])
            ->assertRedirect()
            ->assertSessionHasErrors(['title']);

        $this->assertDatabaseMissing('kategori_pegawai', ['title' => 'Hakim']);
    }

    public function test_update_with_empty_sort_moves_category_to_end(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Pindah Akhir', 1);
        $last = $this->makeCategory('Terakhir', 120);

        $this->put(route('admin.employee-categories.update', $category), ['title' => $category->title, 'sort' => ''])
            ->assertSessionHasNoErrors();

        $this->assertSame(121, $category->refresh()->sort);
        $this->assertSame(120, $last->refresh()->sort);
    }
}
