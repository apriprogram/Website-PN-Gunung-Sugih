import type { PageProps } from '@/types';

/** Item menu navigasi (App\Http\Controllers\Site\Support\SiteNavigation). */
export interface SiteMenuItem {
    id: number;
    label: string;
    url: string;
    /** Path pembanding status aktif (tanpa query & slug), null untuk '#'/tautan luar. */
    match: string | null;
    newTab: boolean;
    children: SiteMenuItem[];
}

export interface SiteLink {
    label: string;
    url: string;
    icon?: string;
    description?: string;
    /** Logo instansi (path gambar), dipakai widget Tautan Website. */
    logo?: string;
}

export interface ContactServiceItem {
    id: number;
    name: string;
    description: string | null;
    phone: string | null;
    whatsapp: string | null;
}

/** Prop bersama `site` dari App\Http\Middleware\ShareSiteData. */
export interface SiteShared {
    name: string;
    region: string;
    menu: SiteMenuItem[];
    contact: { address: string; email: string | null; whatsappUrl: string | null; mapsUrl: string; mapsEmbedUrl?: string | null };
    workHours: { day: string; time: string }[];
    services: ContactServiceItem[];
    social: Partial<Record<'facebook' | 'instagram' | 'youtube' | 'twitter', string>>;
    quickLinks: SiteLink[];
    relatedLinks: SiteLink[];
    innovations: (SiteLink & { image?: string | null })[];
    sipp: { caseList: string; hearingSchedule: string };
    loginUrl: string;
}

export type SitePageProps<T extends object = object> = PageProps<T & { site: SiteShared }>;

export interface Breadcrumb {
    label: string;
    url?: string | null;
}

export interface Attachment {
    url: string;
    name: string;
    extension: string;
    isImage: boolean;
}

export interface PostCard {
    id: number;
    title: string;
    url: string;
    category: number | null;
    categoryLabel: string;
    date: string | null;
    image: string | null;
    attachment: Attachment | null;
    excerpt: string;
    hits: number;
}

export interface GalleryPhoto {
    id: number;
    title: string | null;
    image: string | null;
    description: string | null;
    link: string | null;
    date: string | null;
}

export interface PostDetail extends Omit<PostCard, 'excerpt'> {
    isNews: boolean;
    updatedAt: string | null;
    content: string;
    description: string;
    gallery: GalleryPhoto[];
}

export interface PageFileItem {
    id: number;
    name: string;
    url: string;
    extension: string;
    date: string | null;
}

export interface PageDetail {
    id: number;
    title: string;
    url: string;
    content: string;
    description: string;
    image: string | null;
    hits: number;
    updatedAt: string | null;
    files: PageFileItem[];
}

export interface SectionNav {
    label: string;
    items: { label: string; url: string; newTab: boolean; active: boolean }[];
}

export interface Employee {
    id: number;
    name: string;
    position: string | null;
    rank: string | null;
    categoryId: number | null;
    category: string | null;
    photo: string | null;
    description: string | null;
    vision: string | null;
}

export interface AlbumCard {
    id: number;
    name: string;
    url: string;
    cover: string | null;
    count: number;
}

export interface AlbumWithPhotos {
    id: number;
    name: string;
    url: string;
    items: GalleryPhoto[];
}

export interface VideoItem {
    id: number;
    title: string;
    description: string | null;
    youtubeId: string;
    thumbnail: string;
    watchUrl: string;
    date: string | null;
}

export interface FaqItem {
    id: number;
    question: string;
    answer: string;
    category: string;
    categoryLabel: string;
}

export interface CategoryOption {
    value: number | string;
    label: string;
    count: number;
}

export interface VisitorStats {
    total: number;
    today: number;
    online: number;
    history: { date: string; label: string; count: number }[];
}

export interface HeroSlide {
    badge: string;
    tagline: string;
    title: string;
    description: string;
    image: string;
    alt: string;
    primaryLabel: string;
    primaryUrl: string;
    secondaryLabel: string;
    secondaryUrl: string;
}

/** Feed RSS Mahkamah Agung / Badilum (App\Http\Controllers\Site\Support\RssFeeds). `items = null` = gagal dimuat. */
export interface FeedItem {
    title: string;
    link: string;
    date: string | null;
}

export interface Feed {
    key: string;
    title: string;
    source: string;
    sourceLabel: string;
    items: FeedItem[] | null;
}

export type FeedKey = 'berita-ma' | 'berita-badilum' | 'pengumuman-ma' | 'pengumuman-badilum' | 'berita-pt' | 'pengumuman-pt';

export type Feeds = Record<FeedKey, Feed>;

/** Jadwal sidang SIPP (App\Http\Controllers\Site\Support\CourtSchedule). */
export interface ScheduleItem {
    id: string;
    date: string;
    time: string | null;
    caseNumber: string;
    caseType: string | null;
    classification: string | null;
    agenda: string | null;
    room: string | null;
    mobile: boolean;
    postponed: boolean;
    parties: string | null;
}

export interface Schedule {
    date: string;
    available: boolean;
    items: ScheduleItem[];
    /** Tanggal berjadwal terdekat sebelum/sesudah `date`; hanya diisi bila `items` kosong. */
    previousDate: string | null;
    nextDate: string | null;
    sippUrl: string;
}
