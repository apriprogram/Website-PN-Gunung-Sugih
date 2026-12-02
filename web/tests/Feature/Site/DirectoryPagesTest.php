<?php

declare(strict_types=1);

namespace Tests\Feature\Site;

use App\Models\Album;
use App\Models\Employee;
use App\Models\EmployeeCategory;
use App\Models\Faq;
use App\Models\GalleryItem;
use App\Models\IntegrityZone;
use App\Models\Video;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Halaman pegawai, galeri, video, FAQ, zona integritas, dan hubungi kami. */
class DirectoryPagesTest extends TestCase
{
    /** @var list<callable> */
    private array $cleanup = [];

    protected function tearDown(): void
    {
        // Tabel `pegawai` & `kategori_pegawai` bermesin MyISAM sehingga tidak ikut di-rollback; hapus manual.
        foreach ($this->cleanup as $callback) {
            $callback();
        }
        $this->cleanup = [];

        parent::tearDown();
    }

    public function test_employee_pages(): void
    {
        $judges = EmployeeCategory::query()->create(['title' => 'Hakim']);
        $staff = EmployeeCategory::query()->create(['title' => 'Kesekretariatan']);
        $judge = Employee::query()->create(['nama' => 'Hakim Satu', 'jabatan' => 'Hakim Madya', 'nip' => '1987', 'kategori_pegawai' => $judges->id]);
        $roleModel = Employee::query()->create(['nama' => 'Staf Dua', 'jabatan' => 'Pranata', 'kategori_pegawai' => $staff->id, 'rolemodel' => 1, 'deskripsi' => '<p>Teladan</p>']);
        $this->cleanup[] = static function () use ($judges, $staff, $judge, $roleModel): void {
            Employee::query()->whereKey([$judge->id_pegawai, $roleModel->id_pegawai])->delete();
            EmployeeCategory::query()->whereKey([$judges->id, $staff->id])->delete();
        };

        // Database uji dipakai bersama sesi lain, jadi cukup pastikan data uji ini ikut tampil (tanpa NIP).
        $this->get('/pegawai')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/employees/index')
                ->where('employees', fn ($employees) => collect($employees)->contains('id', $judge->id_pegawai) && collect($employees)->contains('id', $roleModel->id_pegawai))
                ->missing('employees.0.nip'));

        $this->get('/tentang-pengadilan/pegawai/kategori/'.$judges->id)
            ->assertInertia(fn (Assert $page) => $page->has('employees', 1)->where('activeCategory.title', 'Hakim'));

        $this->get('/tentang-pengadilan/pegawai/kategori/999999')->assertNotFound();

        $this->get('/tentang-pengadilan/profil-role-model')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/employees/profiles')
                ->where('employees', fn ($employees) => collect($employees)->firstWhere('id', $roleModel->id_pegawai)['description'] === '<p>Teladan</p>'));

        $this->get('/tentang-pengadilan/profil-agen-perubahan')
            ->assertInertia(fn (Assert $page) => $page->where('employees', fn ($employees) => ! collect($employees)->contains('id', $roleModel->id_pegawai)));
    }

    public function test_gallery_shows_only_visible_albums(): void
    {
        $visible = Album::query()->create(['nama' => 'Apel Pagi', 'status' => 1]);
        $hidden = Album::query()->create(['nama' => 'Album Tersembunyi', 'status' => 0]);
        GalleryItem::query()->create(['group' => $visible->id, 'title' => 'Foto 1', 'image' => 'foto-1.jpg', 'date_upload' => now()]);
        GalleryItem::query()->create(['group' => $hidden->id, 'title' => 'Foto 2', 'image' => 'foto-2.jpg', 'date_upload' => now()]);

        $this->get('/galeri')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('site/gallery/index')->has('albums.data', 1)->where('albums.data.0.count', 1));

        $this->get('/galeri/'.$visible->id.'/apel-pagi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('site/gallery/show')->where('items.data.0.title', 'Foto 1'));

        $this->get('/galeri/'.$hidden->id)->assertNotFound();
    }

    public function test_videos_faq_integrity_zone_and_contact_render(): void
    {
        Video::query()->create(['title' => 'Video Tampil', 'source' => 'EDwfpXMFNjg', 'status' => 'Show', 'date' => now()]);
        Video::query()->create(['title' => 'Video Tersembunyi', 'source' => 'EDwfpXMFNjg', 'status' => 'Hide', 'date' => now()]);
        Faq::query()->create(['pertanyaan' => 'Bagaimana mendaftar perkara?', 'jawaban' => '<p>Melalui e-Court</p>', 'kategori' => 'perdata']);
        IntegrityZone::query()->create(['nama_kategori' => 'AREA I', 'deskripsi' => '<p>Manajemen perubahan</p>']);

        $this->get('/video')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('site/videos/index')->has('videos.data', 1)->where('videos.data.0.youtubeId', 'EDwfpXMFNjg'));

        $this->get('/faq?kategori=perdata')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('site/faq/index')->has('faqs', 1)->where('filters.kategori', 'perdata'));

        $this->get('/reformasi-birokrasi/zona-integritas')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('site/integrity-zone/index')->where('zones.0.slug', 'area-i'));

        $this->get('/hubungi-kami')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('site/contact/index')->has('site.contact.address')->has('site.workHours'));
    }
}
