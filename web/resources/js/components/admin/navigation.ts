import {
    Activity,
    AppWindow,
    Building2,
    CircleHelp,
    ChartColumn,
    Clock,
    FileText,
    FolderOpen,
    Images,
    Info,
    LayoutDashboard,
    Lightbulb,
    ListTree,
    Megaphone,
    Newspaper,
    PhoneCall,
    PlaySquare,
    Presentation,
    Share2,
    ShieldCheck,
    SlidersHorizontal,
    UserCog,
    Users,
    type LucideIcon,
} from 'lucide-react';

export interface NavItem {
    label: string;
    /** Nama rute index. */
    route: string;
    /** Pola rute aktif (Ziggy `route().current()`); boleh beberapa pola. */
    match: string | string[];
    icon: LucideIcon;
    /** Keterangan singkat (dipakai sub-navigasi Site Setting). */
    description?: string;
    /** Buka di tab baru sebagai tautan biasa (bukan navigasi Inertia). */
    external?: boolean;
}

export interface NavGroup {
    label: string;
    items: NavItem[];
}

/** Apakah rute saat ini cocok dengan pola menu. */
export function isNavActive(match: NavItem['match']): boolean {
    return (Array.isArray(match) ? match : [match]).some((pattern) => route().current(pattern));
}

/**
 * Sub-menu halaman "Site Setting" (tab vertikal di kiri konten, seperti halaman Pengaturan website):
 * semua pengaturan isi website selain konten utama (berita, pengumuman, halaman).
 */
export const siteSettingNavigation: NavGroup[] = [
    {
        label: 'Beranda',
        items: [
            { label: 'Slide Beranda', route: 'admin.slides.index', match: 'admin.slides.*', icon: Presentation },
            { label: 'Aplikasi Layanan', route: 'admin.quick-links.index', match: 'admin.quick-links.*', icon: AppWindow },
            { label: 'Inovasi Satker', route: 'admin.innovations.index', match: 'admin.innovations.*', icon: Lightbulb },
        ],
    },
    {
        label: 'Media & SDM',
        items: [
            { label: 'Pegawai', route: 'admin.employees.index', match: 'admin.employee*', icon: Users },
            { label: 'Galeri Foto', route: 'admin.albums.index', match: 'admin.albums.*', icon: Images },
            { label: 'Video', route: 'admin.videos.index', match: 'admin.videos.*', icon: PlaySquare },
        ],
    },
    {
        label: 'Informasi Publik',
        items: [
            { label: 'FAQ', route: 'admin.faqs.index', match: 'admin.faqs.*', icon: CircleHelp },
            { label: 'Layanan Kontak', route: 'admin.contact-services.index', match: 'admin.contact-services.*', icon: PhoneCall },
            { label: 'Zona Integritas', route: 'admin.integrity-zones.index', match: 'admin.integrity-zones.*', icon: ShieldCheck },
            { label: 'Jam Pelayanan', route: 'admin.work-hours.edit', match: 'admin.work-hours.*', icon: Clock },
            { label: 'Indeks Pelayanan Publik', route: 'admin.service-index.edit', match: 'admin.service-index.*', icon: ChartColumn },
            { label: 'Media Sosial', route: 'admin.social-media.edit', match: 'admin.social-media.*', icon: Share2 },
        ],
    },
];

const siteSettingPatterns = siteSettingNavigation.flatMap((group) => group.items.flatMap((item) => (Array.isArray(item.match) ? item.match : [item.match])));

/** Menu sidebar panel admin. Satu-satunya sumber daftar modul. */
export const adminNavigation: NavGroup[] = [
    {
        label: 'Ringkasan',
        items: [{ label: 'Dashboard', route: 'admin.dashboard', match: 'admin.dashboard', icon: LayoutDashboard }],
    },
    {
        label: 'Konten',
        items: [
            { label: 'Berita & Artikel', route: 'admin.posts.index', match: 'admin.posts.*', icon: Newspaper },
            { label: 'Pengumuman', route: 'admin.announcements.index', match: 'admin.announcements.*', icon: Megaphone },
            { label: 'Halaman', route: 'admin.pages.index', match: 'admin.pages.*', icon: FileText },
        ],
    },
    {
        label: 'Website',
        items: [
            { label: 'Site Setting', route: 'admin.slides.index', match: siteSettingPatterns, icon: SlidersHorizontal },
            { label: 'Media Drive', route: 'admin.media-drive', match: 'admin.media-drive', icon: FolderOpen, external: true },
        ],
    },
    {
        label: 'Pengaturan',
        items: [
            { label: 'Menu Navigasi', route: 'admin.menus.index', match: 'admin.menus.*', icon: ListTree },
            { label: 'Pengguna', route: 'admin.users.index', match: 'admin.users.*', icon: UserCog },
            { label: 'Log Aktivitas', route: 'admin.activities.index', match: 'admin.activities.*', icon: Activity },
            { label: 'Tentang', route: 'admin.about', match: 'admin.about', icon: Info },
        ],
    },
];

export const siteIcon = Building2;
