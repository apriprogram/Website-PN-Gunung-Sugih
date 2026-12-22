<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site\Support;

use App\Enums\AlbumPosition;
use App\Enums\PostCategory;
use App\Http\Resources\Site\FaqResource;
use App\Http\Resources\Site\GalleryItemResource;
use App\Http\Resources\Site\PostCardResource;
use App\Http\Resources\Site\VideoResource;
use App\Models\Album;
use App\Models\Faq;
use App\Models\GalleryItem;
use App\Models\IntegrityZone;
use App\Models\Page;
use App\Models\Post;
use App\Models\Slide;
use App\Models\Video;
use App\Support\ContentHtml;
use App\Support\MediaUrl;
use App\Support\ServiceIndex;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Data beranda (di-cache singkat). Hero mengikuti logika website lama:
 * slide 1 "Selamat Datang", lalu maksimal 3 slide dari tabel `slideshow`, dan slide cadangan
 * Zona Integritas & e-Court bila total slide kurang dari 3.
 */
final class HomeContent
{
    /** Batas pengaman jumlah slide hero (semua slide admin normalnya tampil). */
    private const MAX_SLIDES = 20;

    /** Foto gedung tanpa teks/logo: gambar kartu hero bila file slide tidak ada di server media. */
    private const FALLBACK_IMAGE = '/assets/images/gedung-pn-gunung-sugih.webp';

    private const POST_CARD_COLUMNS = ['id_post', 'title', 'title_slug', 'kategori', 'image', 'date_post', 'hits'];

    public function __construct(private readonly SiteNavigation $navigation) {}

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return Cache::remember('site:home', SiteNavigation::CACHE_TTL, fn (): array => [
            'slides' => $this->slides(),
            'news' => $this->news(),
            'announcementTabs' => $this->announcementTabs(),
            'maklumat' => $this->maklumat(),
            'serviceIndex' => $this->serviceIndex(),
            // Ringkasan nilai IKM/IPAK/SPKP (Site Setting › Indeks Pelayanan Publik) untuk grafik widget.
            'serviceIndexData' => ServiceIndex::forSite(),
            'featuredAlbums' => $this->albumsAt([AlbumPosition::Home->value]),
            'sidebarAlbums' => $this->albumsAt([AlbumPosition::Sidebar->value, AlbumPosition::Survey->value]),
            'popup' => $this->albumsAt([AlbumPosition::Popup->value], 1)[0] ?? null,
            // Latar hero: foto pertama album berposisi "Background hero beranda" (null = latar bawaan).
            'heroBackground' => $this->albumsAt([AlbumPosition::HeroBackground->value], 1)[0]['items'][0]['image'] ?? null,
            // Kartu Maklumat: album dengan posisi khusus (dipilih admin di Galeri Foto).
            'maklumatAlbums' => [
                'service' => $this->albumsAt([AlbumPosition::MaklumatService->value], 1)[0] ?? null,
                'publicInfo' => $this->albumsAt([AlbumPosition::MaklumatPublicInfo->value], 1)[0] ?? null,
            ],
            'videos' => $this->videos(),
            'integrityZones' => IntegrityZone::query()->orderBy('id')->get(['id', 'nama_kategori'])
                ->map(static fn (IntegrityZone $zone): array => ['id' => $zone->id, 'name' => $zone->nama_kategori, 'slug' => $zone->slug()])
                ->all(),
            'faqs' => FaqResource::collection(Faq::query()->orderBy('id')->limit(5)->get(['id', 'pertanyaan', 'jawaban', 'kategori']))->resolve(),
        ]);
    }

    /** @return list<array<string, string>> */
    private function slides(): array
    {
        // Semua slide dari admin (Slide Beranda) tampil sesuai urutan; slide bawaan hanya bila admin belum mengisi.
        $rows = Slide::query()->ordered()->limit(self::MAX_SLIDES)->get(['id', 'judul', 'image', 'desc', 'button']);

        $slides = $rows->isNotEmpty() ? [] : [[
            'badge' => 'Website resmi',
            'tagline' => 'Selamat Datang di Website Resmi',
            'title' => (string) config('pngs.name'),
            'description' => ContentHtml::excerpt('Selamat datang di website resmi Pengadilan Negeri Gunung Sugih Kelas IB. Website ini mengimplementasikan SK Ketua Mahkamah Agung RI Nomor 2-144/KMA/SK/VIII/2022 tentang Standar Pelayanan Informasi Publik dan Nomor 026/KMA/SK/II/2012 tentang Standar Pelayanan Peradilan.', 260),
            'image' => self::FALLBACK_IMAGE,
            'alt' => 'Gedung Pengadilan Negeri Gunung Sugih',
            'primaryLabel' => 'Lihat layanan',
            'primaryUrl' => '#layanan',
            'secondaryLabel' => 'Berita terbaru',
            'secondaryUrl' => '#berita',
        ]];

        foreach ($rows as $slide) {
            $title = trim((string) $slide->judul);
            $button = trim((string) $slide->button);

            $slides[] = [
                'badge' => 'Informasi & Layanan',
                'tagline' => 'Pengadilan Negeri Gunung Sugih',
                'title' => $title !== '' ? $title : 'Pelayanan Prima & Berintegritas',
                'description' => ContentHtml::excerpt($slide->desc, 260) ?: 'Memberikan pelayanan hukum yang berkeadilan, transparan, dan akuntabel kepada seluruh lapisan masyarakat pencari keadilan di wilayah Kabupaten Lampung Tengah.',
                'image' => $this->slideImage($slide->image),
                'alt' => $title !== '' ? $title : 'Informasi Pengadilan Negeri Gunung Sugih',
                'primaryLabel' => 'Layanan Publik',
                'primaryUrl' => '#layanan',
                'secondaryLabel' => 'Pelajari Selengkapnya',
                'secondaryUrl' => $button !== '' ? $this->navigation->canonical($button) : '#layanan',
            ];
        }

        if ($rows->isEmpty()) {
            $slides[] = [
                'badge' => 'Zona Integritas',
                'tagline' => 'Menuju Wilayah Bebas dari Korupsi',
                'title' => 'Komitmen Pelayanan Bersih & Anti Korupsi',
                'description' => 'Pengadilan Negeri Gunung Sugih berkomitmen mewujudkan Zona Integritas (ZI) menuju Wilayah Bebas dari Korupsi (WBK) dan Wilayah Birokrasi Bersih dan Melayani (WBBM) dengan integritas penuh.',
                'image' => self::FALLBACK_IMAGE,
                'alt' => 'Zona Integritas PN Gunung Sugih',
                'primaryLabel' => 'Maklumat Pelayanan',
                'primaryUrl' => '#maklumat',
                'secondaryLabel' => 'Inovasi Satker',
                'secondaryUrl' => '#inovasi-satker',
            ];
            $slides[] = [
                'badge' => 'Layanan Digital',
                'tagline' => 'Kemudahan Peradilan Modern',
                'title' => 'Layanan Elektronik e-Court & e-Berpadu',
                'description' => 'Akses layanan peradilan secara daring, cepat, sederhana, dan biaya ringan melalui pendaftaran perkara (e-Filing), pembayaran panjar (e-Payment), dan persidangan elektronik (e-Litigation).',
                'image' => self::FALLBACK_IMAGE,
                'alt' => 'Layanan digital Pengadilan Negeri Gunung Sugih',
                'primaryLabel' => 'Daftar e-Court',
                'primaryUrl' => 'https://ecourt.mahkamahagung.go.id/',
                'secondaryLabel' => 'e-Berpadu',
                'secondaryUrl' => 'https://eberpadu.mahkamahagung.go.id/',
            ];
        }

        return $slides;
    }

    /**
     * Gambar slide dari server media (folder slideshow, lalu terkini); bila tidak ada, foto gedung.
     * Banner cadangan berlogo & berteks tidak dipakai agar kartu hero hanya berisi foto.
     */
    private function slideImage(?string $image): string
    {
        $file = basename(trim((string) $image));
        if ($file !== '' && $file !== '-') {
            if (is_file(public_path('assets/legacy/images/'.$file))) {
                return '/assets/legacy/images/'.rawurlencode($file);
            }

            $disk = Storage::disk('media');
            foreach (['slideshow', 'terkini'] as $folder) {
                if ($disk->exists($folder.'/'.$file)) {
                    return (string) MediaUrl::for($file, $folder);
                }
            }
        }

        return self::FALLBACK_IMAGE;
    }

    /** @return list<array<string, mixed>> */
    private function news(): array
    {
        $posts = Post::query()
            ->news()
            ->published()
            ->latestFirst()
            // 5 berita terbaru bergantian di kartu besar + 6 berikutnya di grid; sisanya lewat "Tampilkan lebih banyak".
            ->limit(11)
            ->get([...self::POST_CARD_COLUMNS, DB::raw('LEFT(deskripsi, 800) AS deskripsi')]);

        return PostCardResource::collection($posts)->resolve();
    }

    /**
     * Tab "Semua" + satu tab per kategori pengumuman yang memiliki data terbit.
     *
     * @return list<array{key: string, label: string, url: string, items: list<array<string, mixed>>}>
     */
    private function announcementTabs(): array
    {
        $base = static fn (): Builder => Post::query()->announcements()->published()->latestFirst();

        $tabs = [[
            'key' => 'semua',
            'label' => 'Semua',
            'url' => route('announcements.index', [], false),
            'items' => PostCardResource::collection($base()->limit(8)->get(self::POST_CARD_COLUMNS))->resolve(),
        ]];

        /** @var array<int, int> $counts */
        $counts = Post::query()->announcements()->published()->whereNotNull('kategori')
            ->selectRaw('kategori, COUNT(*) AS total')
            ->groupBy('kategori')
            ->pluck('total', 'kategori')
            ->all();

        foreach (PostCategory::announcementCases() as $category) {
            if ((int) ($counts[$category->value] ?? 0) === 0) {
                continue;
            }

            $tabs[] = [
                'key' => (string) $category->value,
                'label' => $category->label(),
                'url' => route('announcements.index', ['kategori' => $category->value], false),
                'items' => PostCardResource::collection($base()->where('kategori', $category->value)->limit(6)->get(self::POST_CARD_COLUMNS))->resolve(),
            ];
        }

        return $tabs;
    }

    /**
     * Maklumat sesuai Juknis: ditautkan ke halaman berjudul sama bila ada.
     *
     * @return list<array{title: string, description: string, url: string, available: bool}>
     */
    private function maklumat(): array
    {
        $items = [
            'Maklumat Pelayanan' => 'Janji dan komitmen standar pelayanan Pengadilan Negeri Gunung Sugih kepada masyarakat.',
            'Maklumat Layanan Informasi Publik' => 'Komitmen keterbukaan dan pelayanan informasi publik sesuai standar Mahkamah Agung.',
        ];

        $result = [];
        foreach ($items as $title => $description) {
            $page = Page::query()->published()
                ->where('judul', 'like', '%'.str_replace(' ', '%', $title).'%')
                ->orderBy('id_pages')
                ->first(['id_pages', 'judul']);

            $result[] = [
                'title' => $title,
                'description' => $description,
                'url' => $page !== null ? route('pages.show', ['page' => $page->id_pages, 'slug' => $page->slug()], false) : route('search', ['q' => $title], false),
                'available' => $page !== null,
            ];
        }

        return $result;
    }

    /**
     * Widget "Indeks Pelayanan Publik": survei SISUPER + laporan indeks terbaru dari halaman yang terbit.
     *
     * @return list<array{label: string, url: string, external: bool}>
     */
    private function serviceIndex(): array
    {
        $links = [];

        $survey = collect((array) config('pngs.quick_links'))->firstWhere('label', 'SISUPER');
        if (is_array($survey)) {
            $links[] = ['label' => 'Survei Kepuasan (SISUPER)', 'url' => (string) $survey['url'], 'external' => true];
        }

        $reports = [
            'Indeks Kepuasan Masyarakat (IKM)' => '%Kepuasan Masyarakat%',
            'Indeks Persepsi Anti Korupsi (IPAK)' => '%Persepsi%Korupsi%',
            'Laporan Survei Harian' => '%Survei Harian%',
        ];

        foreach ($reports as $label => $pattern) {
            $page = Page::query()->published()->where('judul', 'like', $pattern)->orderByDesc('id_pages')->first(['id_pages', 'judul']);
            if ($page !== null) {
                $links[] = ['label' => $label, 'url' => route('pages.show', ['page' => $page->id_pages, 'slug' => $page->slug()], false), 'external' => false];
            }
        }

        return $links;
    }

    /**
     * Album tampil pada posisi tertentu beserta fotonya.
     *
     * @param  list<string>  $positions
     * @return list<array{id: int, name: string, url: string, items: list<array<string, mixed>>}>
     */
    private function albumsAt(array $positions, ?int $limit = null): array
    {
        return Album::query()
            ->visible()
            ->whereIn('position', $positions)
            ->has('items')
            ->with(['items' => static fn ($query) => $query->select(['id_media', 'group', 'title', 'image', 'description', 'link', 'date_upload'])])
            ->ordered()
            ->when($limit !== null, static fn (Builder $query) => $query->limit((int) $limit))
            ->get(['id', 'nama'])
            ->map(static fn (Album $album): array => [
                'id' => $album->id,
                'name' => $album->nama,
                'url' => route('gallery.show', ['album' => $album->id, 'slug' => $album->slug()], false),
                'items' => $album->items->take(24)
                    ->map(static fn (GalleryItem $item): array => (new GalleryItemResource($item))->resolve())
                    ->filter(static fn (array $item): bool => $item['image'] !== null)
                    ->values()
                    ->all(),
            ])
            ->filter(static fn (array $album): bool => $album['items'] !== [])
            ->values()
            ->all();
    }

    /** @return list<array<string, mixed>> */
    private function videos(): array
    {
        $videos = Video::query()->visible()->latestFirst()->limit(10)->get(['id', 'title', 'content', 'source', 'date'])
            ->filter(static fn (Video $video): bool => $video->youtubeId() !== '')
            ->take(8)
            ->values();

        return VideoResource::collection($videos)->resolve();
    }
}
