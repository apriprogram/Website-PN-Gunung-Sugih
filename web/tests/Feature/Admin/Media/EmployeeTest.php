<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\Media;

use App\Models\Employee;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Admin\Media\Concerns\CreatesEmployees;
use Tests\Feature\Admin\Media\Concerns\FakesMediaDisk;
use Tests\TestCase;

class EmployeeTest extends TestCase
{
    use CreatesEmployees;
    use FakesMediaDisk;

    public function test_index_filters_by_category_role_and_search(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Hakim Uji');
        $this->makeEmployee(['nama' => 'Hakim Role Model', 'kategori_pegawai' => $category->id, 'rolemodel' => 1, 'sort' => 2]);
        $this->makeEmployee(['nama' => 'Hakim Biasa', 'kategori_pegawai' => $category->id, 'rolemodel' => 0, 'sort' => 1]);

        $this->get(route('admin.employees.index', ['category' => $category->id, 'role' => 1, 'q' => 'Hakim']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/media/employees/index')
                ->has('employees.data', 1)
                ->where('employees.data.0.name', 'Hakim Role Model')
                ->where('employees.data.0.roleModelLabel', 'Role Model')
                ->where('employees.data.0.category.title', $category->title)
                // Mode atur urutan memuat seluruh pegawai kategori, urut `sort`.
                ->has('sortable', 2)
                ->where('sortable.0.name', 'Hakim Biasa'));
    }

    public function test_index_without_category_has_no_sortable_list(): void
    {
        $this->actingAsAdmin();

        $this->get(route('admin.employees.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/media/employees/index')->where('sortable', null)->has('categories'));
    }

    public function test_show_returns_json_for_view_modal(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Panitera Uji');
        $employee = $this->makeEmployee(['nama' => 'Detail Pegawai', 'kategori_pegawai' => $category->id, 'visimisi' => 'Melayani', 'img' => 'foto.jpg']);

        $this->getJson(route('admin.employees.show', $employee))
            ->assertOk()
            ->assertJsonPath('data.name', 'Detail Pegawai')
            ->assertJsonPath('data.category.title', $category->title)
            ->assertJsonPath('data.visionMission', 'Melayani')
            ->assertJsonPath('data.photoUrl', config('pngs.media_url').'/pegawai/foto.jpg');
    }

    public function test_store_saves_employee_with_photo_and_next_sort(): void
    {
        $this->fakeMediaDisk();
        $this->actingAsAdmin();
        $category = $this->makeCategory('Kepaniteraan Uji');
        $this->makeEmployee(['kategori_pegawai' => $category->id, 'sort' => 4]);

        $this->post(route('admin.employees.store'), [
            'nama' => 'Pegawai Baru',
            'nip' => '199001012015031002',
            'gol' => 'III/b',
            'jabatan' => 'Panitera Pengganti',
            'kategori_pegawai' => $category->id,
            'rolemodel' => 2,
            'sort' => '',
            'deskripsi' => 'Deskripsi singkat',
            'photo' => UploadedFile::fake()->create('foto pegawai.jpg', 200, 'image/jpeg'),
        ])->assertRedirect(route('admin.employees.index'));

        $employee = Employee::query()->where('nama', 'Pegawai Baru')->firstOrFail();
        $this->assertSame(5, $employee->sort);
        $this->assertSame(2, $employee->rolemodel);
        $this->assertStringStartsWith('pegawai-baru-', (string) $employee->img);
        Storage::disk('media')->assertExists('pegawai/'.$employee->img);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'pegawai', 'model_id' => $employee->id_pegawai]);
    }

    public function test_store_validates_input(): void
    {
        $this->fakeMediaDisk();
        $this->actingAsAdmin();

        $this->post(route('admin.employees.store'), [
            'nama' => '',
            'kategori_pegawai' => 999999,
            'rolemodel' => 9,
            'sort' => 500,
            'photo' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
        ])->assertSessionHasErrors(['nama', 'kategori_pegawai', 'rolemodel', 'sort', 'photo']);

        $this->post(route('admin.employees.store'), [
            'nama' => 'Foto Terlalu Besar',
            'rolemodel' => 0,
            'photo' => UploadedFile::fake()->create('besar.jpg', 5000, 'image/jpeg'),
        ])->assertSessionHasErrors(['photo']);
    }

    public function test_update_keeps_photo_and_replaces_it_via_method_spoofing(): void
    {
        $this->fakeMediaDisk();
        $this->actingAsAdmin();
        $employee = $this->makeEmployee(['nama' => 'Nama Lama', 'img' => 'lama.jpg', 'sort' => 7]);

        $this->put(route('admin.employees.update', $employee), ['nama' => 'Nama Baru', 'rolemodel' => 1, 'sort' => 7])
            ->assertRedirect(route('admin.employees.index'));
        $employee->refresh();
        $this->assertSame('Nama Baru', $employee->nama);
        $this->assertSame('lama.jpg', $employee->img);
        $this->assertSame(1, $employee->rolemodel);

        // Form dengan file dikirim sebagai POST + _method=put (multipart).
        $this->post(route('admin.employees.update', $employee), [
            '_method' => 'put',
            'nama' => 'Nama Baru',
            'rolemodel' => 1,
            'photo' => UploadedFile::fake()->create('baru.png', 120, 'image/png'),
        ])->assertRedirect(route('admin.employees.index'));

        $employee->refresh();
        $this->assertNotSame('lama.jpg', $employee->img);
        $this->assertNotSame(7, $employee->sort, 'Urutan kosong saat ubah = pindah ke urutan terakhir.');
        Storage::disk('media')->assertExists('pegawai/'.$employee->img);
    }

    public function test_reorder_sets_sort_within_one_category(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Urutan Uji');
        $other = $this->makeCategory('Kategori Lain');
        $a = $this->makeEmployee(['nama' => 'A', 'kategori_pegawai' => $category->id, 'sort' => 30]);
        $b = $this->makeEmployee(['nama' => 'B', 'kategori_pegawai' => $category->id, 'sort' => 31]);
        $c = $this->makeEmployee(['nama' => 'C', 'kategori_pegawai' => $category->id, 'sort' => 32]);
        $outside = $this->makeEmployee(['nama' => 'Luar', 'kategori_pegawai' => $other->id, 'sort' => 9]);

        $this->from(route('admin.employees.index'))
            ->post(route('admin.employees.reorder'), ['category_id' => $category->id, 'ids' => [$c->id_pegawai, $a->id_pegawai, $b->id_pegawai]])
            ->assertRedirect(route('admin.employees.index'))
            ->assertSessionHasNoErrors();

        $this->assertSame(1, $c->refresh()->sort);
        $this->assertSame(2, $a->refresh()->sort);
        $this->assertSame(3, $b->refresh()->sort);
        $this->assertSame(9, $outside->refresh()->sort);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'pegawai', 'model_id' => 0]);
    }

    public function test_reorder_rejects_employees_from_another_category(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Urutan Uji');
        $other = $this->makeCategory('Kategori Lain');
        $a = $this->makeEmployee(['kategori_pegawai' => $category->id, 'sort' => 1]);
        $outside = $this->makeEmployee(['kategori_pegawai' => $other->id, 'sort' => 1]);

        $this->post(route('admin.employees.reorder'), ['category_id' => $category->id, 'ids' => [$outside->id_pegawai, $a->id_pegawai]])
            ->assertSessionHasErrors(['ids']);

        $this->post(route('admin.employees.reorder'), ['category_id' => '', 'ids' => []])
            ->assertSessionHasErrors(['category_id', 'ids']);
    }

    public function test_destroy_deletes_row_but_keeps_photo_file(): void
    {
        $this->fakeMediaDisk();
        Storage::disk('media')->put('pegawai/arsip.jpg', 'foto');
        $this->actingAsAdmin();
        $employee = $this->makeEmployee(['nama' => 'Akan Dihapus', 'img' => 'arsip.jpg']);

        $this->from(route('admin.employees.index'))
            ->delete(route('admin.employees.destroy', $employee))
            ->assertRedirect(route('admin.employees.index'));

        $this->assertDatabaseMissing('pegawai', ['id_pegawai' => $employee->id_pegawai]);
        Storage::disk('media')->assertExists('pegawai/arsip.jpg');
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('admin.employees.index'))->assertRedirect(route('login'));
    }

    public function test_text_outside_latin1_gets_validation_error_instead_of_server_error(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.employees.store'), [
            'nama' => 'Budi 😀',
            'jabatan' => '法官',
            'rolemodel' => 0,
        ])->assertRedirect()->assertSessionHasErrors(['nama', 'jabatan']);

        // Jangan membandingkan teks non-latin1 langsung ke kolom latin1 (memicu SQL error yang sama).
        $this->assertSame(0, Employee::query()->where('nama', 'like', 'Budi%')->count());
    }

    public function test_html_description_stores_unsupported_characters_as_entities(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.employees.store'), [
            'nama' => 'Pegawai Emoji Deskripsi',
            'rolemodel' => 0,
            'deskripsi' => '<p>Salam 😀 hormat</p>',
        ])->assertRedirect(route('admin.employees.index'))->assertSessionHasNoErrors();

        $employee = Employee::query()->where('nama', 'Pegawai Emoji Deskripsi')->firstOrFail();
        $this->assertSame('<p>Salam &#x1F600; hormat</p>', $employee->deskripsi);
    }

    public function test_search_with_unsupported_characters_does_not_fail(): void
    {
        $this->actingAsAdmin();
        $this->makeEmployee(['nama' => 'Hakim Pencarian']);

        $this->get(route('admin.employees.index', ['q' => '😀 Hakim Pencarian']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('employees.data.0.name', 'Hakim Pencarian'));
    }

    public function test_update_with_empty_sort_moves_employee_to_end_of_category(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Akhir Uji');
        $first = $this->makeEmployee(['nama' => 'Pertama', 'kategori_pegawai' => $category->id, 'sort' => 1]);
        $this->makeEmployee(['nama' => 'Kedua', 'kategori_pegawai' => $category->id, 'sort' => 2]);
        $this->makeEmployee(['nama' => 'Ketiga', 'kategori_pegawai' => $category->id, 'sort' => 3]);

        $this->put(route('admin.employees.update', $first), ['nama' => 'Pertama', 'kategori_pegawai' => $category->id, 'rolemodel' => 0, 'sort' => ''])
            ->assertRedirect(route('admin.employees.index'));

        $this->assertSame(4, $first->refresh()->sort);
    }

    public function test_reorder_flushes_site_cache_and_is_idempotent(): void
    {
        $this->actingAsAdmin();
        $category = $this->makeCategory('Cache Uji');
        $a = $this->makeEmployee(['kategori_pegawai' => $category->id, 'sort' => 1]);
        $b = $this->makeEmployee(['kategori_pegawai' => $category->id, 'sort' => 2]);
        Cache::put('site:home', 'urutan-lama');

        $payload = ['category_id' => $category->id, 'ids' => [$b->id_pegawai, $a->id_pegawai]];
        $this->post(route('admin.employees.reorder'), $payload)->assertSessionHasNoErrors();
        $this->assertFalse(Cache::has('site:home'));

        // Dikirim ulang (mis. jaringan putus lalu diulang) menghasilkan urutan yang sama.
        $this->post(route('admin.employees.reorder'), $payload)->assertSessionHasNoErrors();
        $this->assertSame(1, $b->refresh()->sort);
        $this->assertSame(2, $a->refresh()->sort);
    }
}
