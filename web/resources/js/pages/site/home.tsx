import { Deferred, Link, usePage } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock, ImageIcon, LoaderCircle, Landmark, Lightbulb, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { CourtSchedule, ScheduleSkeleton } from '@/components/site/court-schedule';
import { FaqAccordion } from '@/components/site/faq-accordion';
import { ANNOUNCEMENT_LIST, FeedAnnouncementLine, FeedCard, FeedUnavailable, LoadingLines, LocalAnnouncementLine } from '@/components/site/feed-items';
import { HeroSlider } from '@/components/site/hero-slider';
import { Lightbox, PopupNotice, VideoModal } from '@/components/site/overlays';
import { NoTranslate } from '@/components/site/no-translate';
import { FeaturedNews, NewsCard } from '@/components/site/post-items';
import { SectionHeading, SeeAllLink } from '@/components/site/section-heading';
import {
    AlbumWidget,
    RelatedLinksWidget,
    SearchWidget,
    ServiceIndexWidget,
    SocialAccountsWidget,
    TranslateWidget,
    VisitorStatsWidget,
    WorkHoursWidget,
} from '@/components/site/sidebar-widgets';
import { SmartLink } from '@/components/site/smart-link';
import type { AlbumWithPhotos, FaqItem, Feeds, GalleryPhoto, HeroSlide, PostCard, Schedule, SitePageProps, VideoItem, VisitorStats } from '@/components/site/types';
import { VideoCarousel } from '@/components/site/video-items';
import { buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Segmented } from '@/components/ui/segmented';
import SiteLayout from '@/layouts/site-layout';

interface AnnouncementTab {
    key: string;
    label: string;
    url: string;
    items: PostCard[];
}

interface Props {
    slides: HeroSlide[];
    news: PostCard[];
    announcementTabs: AnnouncementTab[];
    maklumat: { title: string; description: string; url: string; available: boolean }[];
    serviceIndex: { label: string; url: string; external: boolean }[];
    featuredAlbums: AlbumWithPhotos[];
    sidebarAlbums: AlbumWithPhotos[];
    popup: AlbumWithPhotos | null;
    heroBackground: string | null;
    maklumatAlbums: { service: AlbumWithPhotos | null; publicInfo: AlbumWithPhotos | null };
    videos: VideoItem[];
    integrityZones: { id: number; name: string; slug: string }[];
    faqs: FaqItem[];
    stats: VisitorStats;
    /** Dimuat belakangan (Inertia deferred props). */
    feeds?: Feeds;
    schedule?: Schedule;
}

const POPUP_STORAGE_KEY = 'pngs-popup-seen';
const PT_URL = 'https://pt-tanjungkarang.go.id/';
/** Album yang tidak ditampilkan sebagai kartu Info Grafis di beranda (permintaan pengguna). */
const HIDDEN_INFOGRAPHICS = /\b(social|sosial)\s*media\b|\bjam\s+pelayanan\b|\bjadwal\s+sidang\b/i;

/**
 * Beranda. Hero slider + layanan aplikasi MA; di bawahnya tata letak mengikuti wireframe Juknis Pembaruan Website 2026:
 * kolom utama (Maklumat → Berita → Pengumuman → RSS → Jadwal Sidang → Video & banner → Hubungi Kami) dan sidebar
 * (Alih Bahasa → Pencarian → Jam Kerja → Indeks Pelayanan Publik → Tautan Website → Sosial Media → Statistik Situs).
 */
export default function Home(props: SitePageProps<Props>) {
    const { site } = usePage<SitePageProps>().props;
    const [video, setVideo] = useState<VideoItem | null>(null);

    const surveyAlbum = props.sidebarAlbums.find((album) => /survei|survey|ikm/i.test(album.name)) ?? null;
    const maklumatAlbum = props.featuredAlbums.find((album) => /maklumat/i.test(album.name)) ?? null;
    const infographics = [...props.featuredAlbums.filter((album) => album !== maklumatAlbum), ...props.sidebarAlbums.filter((album) => album !== surveyAlbum)].filter(
        (album) => !HIDDEN_INFOGRAPHICS.test(album.name),
    );

    return (
        <SiteLayout hero={<HeroSlider slides={props.slides} quickLinks={site.quickLinks} background={props.heroBackground} />}>
            <div id="layanan" className="container-page grid gap-14 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-16 2xl:grid-cols-[minmax(0,1fr)_380px] 2xl:gap-20">
                <div className="flex min-w-0 flex-col gap-16 sm:gap-20">
                    <MaklumatSection items={props.maklumat} album={maklumatAlbum} dedicated={props.maklumatAlbums} />
                    <NewsSection news={props.news} />
                    <AnnouncementsSection local={props.announcementTabs[0]} />
                    <FeedsSection />
                    <ScheduleSection />
                    <MediaSection videos={props.videos} onPlay={setVideo} />
                </div>

                <aside className="flex flex-col gap-6" aria-label="Informasi tambahan">
                    <TranslateWidget />
                    <SearchWidget />
                    <WorkHoursWidget hours={site.workHours} />
                    <ServiceIndexWidget links={props.serviceIndex} album={surveyAlbum} />
                    <RelatedLinksWidget links={site.relatedLinks} />
                    <SocialAccountsWidget social={site.social} />
                    <VisitorStatsWidget stats={props.stats} />
                    {infographics.map((album) => (
                        <AlbumWidget key={album.id} album={album} />
                    ))}
                </aside>
            </div>

            {/* Inovasi Satker & Hubungi Kami selebar container halaman (tanpa sidebar). */}
            <div className="container-page flex flex-col gap-16 pb-16 sm:gap-20 sm:pb-20">
                <InnovationSection />
                <ContactSection />
            </div>

            <section className="border-t border-line py-16 sm:py-20">
                <div className="container-page grid gap-14 lg:grid-cols-2 lg:gap-16">
                    <IntegrityZoneSection zones={props.integrityZones} />
                    {props.faqs.length > 0 && <FaqSection faqs={props.faqs} />}
                </div>
            </section>

            <VideoModal video={video} onClose={() => setVideo(null)} />
            {props.popup && <HomePopup album={props.popup} />}
        </SiteLayout>
    );
}

/**
 * Maklumat: dua kartu bergambar (poster SK). Gambar & tautan dikelola admin lewat Galeri, album berposisi "Beranda"
 * yang namanya memuat "Maklumat": foto berjudul "... Informasi Publik" untuk kartu kedua, foto lain untuk kartu pertama.
 * Prioritas: album berposisi "Maklumat Pelayanan" / "Maklumat Layanan Informasi Publik" (foto pertamanya).
 * Klik kartu: buka tautan foto (mis. PDF SK) bila ada, jika tidak tampilkan gambarnya; tanpa foto → halaman terkait.
 */
function MaklumatSection({ items, album, dedicated }: { items: Props['maklumat']; album: AlbumWithPhotos | null; dedicated: Props['maklumatAlbums'] }) {
    const [viewer, setViewer] = useState<GalleryPhoto | null>(null);
    const photos = album?.items ?? [];
    const legacyPublicInfo = photos.find((photo) => photo.title !== null && /informasi\s+publik/i.test(photo.title)) ?? null;
    const legacyService =
        photos.find((photo) => photo !== legacyPublicInfo && photo.title !== null && /maklumat\s+pelayanan|standar\s+pelayanan/i.test(photo.title)) ??
        photos.find((photo) => photo !== legacyPublicInfo) ??
        null;
    const service = dedicated?.service?.items[0] ?? legacyService;
    const publicInfo = dedicated?.publicInfo?.items[0] ?? legacyPublicInfo;

    return (
        <section id="maklumat" aria-label="Maklumat">
            <div className="grid gap-6 sm:grid-cols-2">
                {items.map((item, index) => (
                    <MaklumatCard key={item.title} title={item.title} fallbackUrl={item.url} photo={index === 0 ? service : publicInfo} onView={setViewer} />
                ))}
            </div>
            <Lightbox photos={viewer ? [viewer] : []} index={viewer ? 0 : null} onIndexChange={(index) => index === null && setViewer(null)} title={viewer?.title ?? 'Maklumat'} />
        </section>
    );
}

function MaklumatCard({ title, fallbackUrl, photo, onView }: { title: string; fallbackUrl: string; photo: GalleryPhoto | null; onView: (photo: GalleryPhoto) => void }) {
    const [failed, setFailed] = useState(false);
    const hasImage = Boolean(photo?.image) && !failed;
    const className = 'group card block w-full overflow-hidden text-left transition-colors hover:ring-primary/30';

    const body = (
        <>
            <span className="flex aspect-video items-center justify-center overflow-hidden bg-surface-muted sm:aspect-[2/1]">
                {hasImage ? (
                    <img src={photo?.image ?? ''} alt={title} loading="lazy" decoding="async" onError={() => setFailed(true)} className="size-full object-contain transition-transform duration-500 group-hover:scale-[1.02]" />
                ) : (
                    <span className="flex flex-col items-center gap-2 text-subtle">
                        <ImageIcon className="size-12" strokeWidth={1.5} aria-hidden />
                        <span className="text-xs">Gambar belum tersedia</span>
                    </span>
                )}
            </span>
            <span className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
                <span className="font-display text-[15px] leading-snug font-semibold text-fg group-hover:text-primary">{title}</span>
                <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
        </>
    );

    if (photo?.link) {
        return (
            <SmartLink href={photo.link} newTab={/^https?:/i.test(photo.link) || /\.pdf($|\?)/i.test(photo.link)} className={className}>
                {body}
            </SmartLink>
        );
    }

    if (photo && hasImage) {
        return (
            <button type="button" onClick={() => onView(photo)} className={className} aria-label={`Lihat ${title}`}>
                {body}
            </button>
        );
    }

    return (
        <Link href={fallbackUrl} className={className}>
            {body}
        </Link>
    );
}

/** Jumlah berita terbaru yang bergantian di kartu besar; sisanya tampil di grid. */
const FEATURED_COUNT = 5;

/**
 * Berita Terkini: kartu besar bergantian (5 terbaru, dari terbaru ke lama), grid kartu berikutnya, lalu tombol
 * "Tampilkan lebih banyak" di tengah yang memuat 6 berita lagi dari /berita/lainnya tanpa pindah halaman.
 */
function NewsSection({ news }: { news: PostCard[] }) {
    const featured = news.slice(0, FEATURED_COUNT);
    const [extra, setExtra] = useState<PostCard[]>([]);
    const [hasMore, setHasMore] = useState(news.length > FEATURED_COUNT);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const grid = [...news.slice(FEATURED_COUNT), ...extra];

    const loadMore = async () => {
        setLoading(true);
        setFailed(false);
        try {
            const response = await fetch(`/berita/lainnya?offset=${news.length + extra.length}`, { headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error(String(response.status));
            const data = (await response.json()) as { items: PostCard[]; hasMore: boolean };
            setExtra((items) => [...items, ...data.items.filter((item) => !items.some((existing) => existing.id === item.id))]);
            setHasMore(data.hasMore);
        } catch {
            setFailed(true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section id="berita" aria-labelledby="judul-berita">
            <SectionHeading id="judul-berita" title="Berita Terkini" action={<SeeAllLink href="/berita" />} />
            {news.length === 0 ? (
                <div className="card">
                    <EmptyState title="Belum ada berita" description="Berita terbaru akan tampil di sini." />
                </div>
            ) : (
                <>
                    <FeaturedNews posts={featured} />
                    {grid.length > 0 && (
                        <div className="mt-12 grid gap-x-6 gap-y-10 border-t border-line pt-10 sm:grid-cols-2 xl:grid-cols-3">
                            {grid.map((post) => (
                                <NewsCard key={post.id} post={post} />
                            ))}
                        </div>
                    )}
                    {(hasMore || failed) && (
                        <div className="mt-10 flex flex-col items-center gap-2">
                            <button type="button" onClick={loadMore} disabled={loading} className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
                                {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
                                {loading ? 'Memuat…' : 'Tampilkan lebih banyak'}
                            </button>
                            {failed && (
                                <p className="text-xs text-danger" role="alert">
                                    Berita gagal dimuat. Silakan coba lagi.
                                </p>
                            )}
                        </div>
                    )}
                </>
            )}
        </section>
    );
}

type AnnouncementSource = 'terbaru' | 'ma' | 'badilum';

/** Pengumuman bertab seperti website lama: Terbaru (PN Gunung Sugih), Mahkamah Agung, Badan Peradilan Umum. */
function AnnouncementsSection({ local }: { local: AnnouncementTab | undefined }) {
    const [source, setSource] = useState<AnnouncementSource>('terbaru');
    const items = local?.items.slice(0, 6) ?? [];

    return (
        <section id="pengumuman" aria-labelledby="judul-pengumuman">
            <SectionHeading id="judul-pengumuman" title="Pengumuman" action={source === 'terbaru' ? <SeeAllLink href="/pengumuman" /> : undefined} />
            <Segmented<AnnouncementSource>
                label="Sumber pengumuman"
                className="mb-6"
                value={source}
                onChange={setSource}
                items={[
                    { value: 'terbaru', label: 'Terbaru' },
                    { value: 'ma', label: 'Mahkamah Agung' },
                    { value: 'badilum', label: 'Badan Peradilan Umum' },
                ]}
            />
            <div role="tabpanel" aria-label="Daftar pengumuman">
                {source === 'terbaru' &&
                    (items.length === 0 ? (
                        <div className="card">
                            <EmptyState title="Belum ada pengumuman" description="Pengumuman resmi akan tampil di sini." />
                        </div>
                    ) : (
                        <ul className={ANNOUNCEMENT_LIST}>
                            {items.map((post) => (
                                <li key={post.id}>
                                    <LocalAnnouncementLine post={post} />
                                </li>
                            ))}
                        </ul>
                    ))}
                {source !== 'terbaru' && (
                    <Deferred data="feeds" fallback={<LoadingLines rows={4} />}>
                        <RemoteAnnouncements source={source} />
                    </Deferred>
                )}
            </div>
        </section>
    );
}

function RemoteAnnouncements({ source }: { source: Exclude<AnnouncementSource, 'terbaru'> }) {
    const { feeds } = usePage<SitePageProps<{ feeds?: Feeds }>>().props;
    const feed = feeds?.[source === 'ma' ? 'pengumuman-ma' : 'pengumuman-badilum'];
    if (!feed) return null;
    if (feed.items === null || feed.items.length === 0) return <FeedUnavailable feed={feed} />;

    return (
        <ul className={ANNOUNCEMENT_LIST}>
            {feed.items.map((item, index) => (
                <li key={`${item.link}-${index}`}>
                    <FeedAnnouncementLine item={item} tone={source === 'ma' ? 'primary' : 'ink'} sourceLabel={feed.sourceLabel} />
                </li>
            ))}
        </ul>
    );
}

/** Kotak RSS dua kolom: Berita MA | Berita Badilum, Pengumuman MA | Pengumuman Badilum, Pengadilan Tinggi. */
function FeedsSection() {
    return (
        <section id="rss" aria-labelledby="judul-rss">
            <SectionHeading id="judul-rss" title="Mahkamah Agung & Badan Peradilan Umum" description="Berita dan pengumuman terbaru dari lembaga induk, diperbarui otomatis." />
            <Deferred
                data="feeds"
                fallback={
                    <div className="grid gap-6 md:grid-cols-2">
                        {Array.from({ length: 4 }, (_, index) => (
                            <div key={index} className="h-72 animate-pulse rounded-card bg-surface-muted" />
                        ))}
                    </div>
                }
            >
                <FeedGrid />
            </Deferred>
            <a
                href={PT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-6 flex flex-col gap-4 rounded-card bg-surface-muted p-5 transition-colors hover:bg-primary-soft sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
                <span className="flex items-center gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-surface text-primary">
                        <Landmark className="size-6" aria-hidden />
                    </span>
                    <span>
                        <span className="block font-display text-[15px] font-semibold text-fg group-hover:text-primary">
                            Berita & Pengumuman <NoTranslate>Pengadilan Tinggi Tanjung Karang</NoTranslate>
                        </span>
                        <span className="block text-[13px] text-muted">Informasi terbaru dari pengadilan tingkat banding wilayah Lampung.</span>
                    </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-primary">
                    pt-tanjungkarang.go.id <ArrowUpRight className="size-4" aria-hidden />
                </span>
            </a>
        </section>
    );
}

function FeedGrid() {
    const { feeds } = usePage<SitePageProps<{ feeds?: Feeds }>>().props;
    if (!feeds) return null;

    return (
        <div className="grid gap-6 md:grid-cols-2">
            <FeedCard feed={feeds['berita-ma']} kind="berita" />
            <FeedCard feed={feeds['berita-badilum']} kind="berita" />
            <FeedCard feed={feeds['pengumuman-ma']} kind="pengumuman" />
            <FeedCard feed={feeds['pengumuman-badilum']} kind="pengumuman" />
        </div>
    );
}

function ScheduleSection() {
    return (
        <section id="jadwal-sidang" aria-labelledby="judul-jadwal">
            <SectionHeading
                id="judul-jadwal"
                title="Jadwal Sidang"
                description="Agenda persidangan dari Sistem Informasi Penelusuran Perkara (SIPP)."
                action={<SeeAllLink href="/jadwal-sidang">Halaman jadwal</SeeAllLink>}
            />
            <Deferred data="schedule" fallback={<ScheduleSkeleton />}>
                <DeferredSchedule />
            </Deferred>
        </section>
    );
}

function DeferredSchedule() {
    const { schedule } = usePage<SitePageProps<{ schedule?: Schedule }>>().props;
    return schedule ? <CourtSchedule initial={schedule} /> : null;
}

/** Video pengadilan sesuai wireframe "Video / Tautan Banner Pengadilan". */
function MediaSection({ videos, onPlay }: { videos: VideoItem[]; onPlay: (video: VideoItem) => void }) {
    return (
        <section id="video" aria-labelledby="judul-video">
            <SectionHeading id="judul-video" title="Video Pengadilan" action={<SeeAllLink href="/video" />} />
            {videos.length > 0 ? (
                <VideoCarousel videos={videos} onPlay={onPlay} compact />
            ) : (
                <div className="card">
                    <EmptyState title="Belum ada video" />
                </div>
            )}
        </section>
    );
}

/**
 * Inovasi Satker selebar halaman (dikelola di admin → Site Setting → Inovasi Satker). Kartu ringkas gaya "glass":
 * gambar inovasi memudar ke latar, atau lencana ikon bercincin bila tanpa gambar; nama & deskripsi rata tengah.
 * Seluruh kartu membuka tautan inovasi di tab baru.
 */
function InnovationSection() {
    const { site } = usePage<SitePageProps>().props;
    const track = useRef<HTMLDivElement>(null);
    const [edges, setEdges] = useState({ start: true, end: true });

    // Tombol geser hanya aktif bila masih ada kartu di kiri/kanan.
    const updateEdges = useCallback(() => {
        const el = track.current;
        if (!el) return;
        setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    }, []);

    useEffect(() => {
        updateEdges();
        window.addEventListener('resize', updateEdges);
        return () => window.removeEventListener('resize', updateEdges);
    }, [updateEdges, site.innovations.length]);

    if (site.innovations.length === 0) return null;

    const scrollBy = (direction: 1 | -1) => {
        const el = track.current;
        if (!el) return;
        const card = el.querySelector('a');
        el.scrollBy({ left: direction * ((card?.clientWidth ?? 260) + 20), behavior: 'smooth' });
    };
    const scrollable = !(edges.start && edges.end);
    const navButton =
        'flex size-9 items-center justify-center rounded-full text-fg ring-1 ring-line-strong ring-inset transition-colors hover:bg-primary hover:text-white hover:ring-primary disabled:pointer-events-none disabled:opacity-35';

    return (
        <section id="inovasi-satker" aria-labelledby="judul-inovasi" className="scroll-mt-24">
            <SectionHeading
                id="judul-inovasi"
                title="Inovasi Satker"
                action={
                    scrollable ? (
                        <span className="flex gap-2">
                            <button type="button" onClick={() => scrollBy(-1)} disabled={edges.start} aria-label="Inovasi sebelumnya" className={navButton}>
                                <ChevronLeft className="size-4" />
                            </button>
                            <button type="button" onClick={() => scrollBy(1)} disabled={edges.end} aria-label="Inovasi berikutnya" className={navButton}>
                                <ChevronRight className="size-4" />
                            </button>
                        </span>
                    ) : undefined
                }
            />
            {/* Satu baris; bila kartu melebihi lebar container, geser horizontal (snap per kartu, swipe di HP). */}
            <div
                ref={track}
                onScroll={updateEdges}
                className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pt-1 pb-3 sm:-mx-6 sm:scroll-px-6 sm:gap-5 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0"
            >
                {site.innovations.map((item) => (
                    <a
                        key={item.label + item.url}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative isolate flex aspect-[4/5] w-[68%] shrink-0 snap-start flex-col sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)] xl:w-[calc((100%-5rem)/5)] items-center justify-end overflow-hidden rounded-[28px] bg-linear-to-b from-primary-soft via-surface to-surface px-4 pb-5 text-center ring-1 ring-line transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgb(154_33_9/0.45)] motion-reduce:hover:translate-y-0 sm:px-5 sm:pb-6"
                    >
                        {item.image ? (
                            <>
                                {/* Gambar inovasi mengisi bagian atas kartu, memudar halus ke latar di bawah (seperti referensi). */}
                                <img src={item.image} alt="" loading="lazy" className="absolute inset-x-0 top-0 -z-20 h-[68%] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                                <span aria-hidden className="absolute inset-x-0 top-[28%] -z-10 h-[42%] bg-linear-to-b from-transparent via-surface/80 to-surface" />
                            </>
                        ) : (
                            <>
                                {/* Tanpa gambar: cahaya blur brand + lencana ikon bercincin dengan gelembung kaca. */}
                                <span aria-hidden className="absolute -top-16 -left-10 -z-10 size-48 rounded-full bg-primary/20 blur-3xl" />
                                <span aria-hidden className="absolute -top-10 -right-12 -z-10 size-44 rounded-full bg-gold/30 blur-3xl" />
                                <span className="absolute top-[15%] left-1/2 flex size-20 -translate-x-1/2 items-center justify-center rounded-full bg-white/80 p-1.5 shadow-[0_10px_30px_-12px_rgb(18_1_0/0.35)] ring-1 ring-white backdrop-blur-sm transition-transform duration-500 group-hover:scale-105 sm:size-24 dark:bg-white/10">
                                    <span className="flex size-full items-center justify-center rounded-full bg-linear-to-br from-primary to-[#d14a1f] text-white">
                                        <Lightbulb className="size-8" strokeWidth={1.75} aria-hidden />
                                    </span>
                                    <span aria-hidden className="absolute -right-2.5 -bottom-1.5 size-12 rounded-full bg-white/45 ring-1 ring-white/70 backdrop-blur-md dark:bg-white/10" />
                                </span>
                            </>
                        )}

                        <NoTranslate className="font-display text-lg leading-tight font-semibold text-fg sm:text-xl">{item.label}</NoTranslate>
                        {item.description && <span className="mt-1.5 line-clamp-2 max-w-[28ch] text-[12px] leading-relaxed text-muted sm:text-[13px]">{item.description}</span>}
                        <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-primary opacity-80 transition-opacity group-hover:opacity-100">
                            Buka inovasi <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                        </span>
                        <span className="sr-only">(membuka tab baru)</span>
                    </a>
                ))}
            </div>
        </section>
    );
}

/** "Hubungi Kami" selebar halaman (alamat, telepon, email, jam pelayanan). */
function ContactSection() {
    const { site } = usePage<SitePageProps>().props;
    const phones = site.services.filter((service) => service.phone);

    return (
        <section id="hubungi" aria-labelledby="judul-hubungi">
            <SectionHeading id="judul-hubungi" title="Hubungi Kami" action={<SeeAllLink href="/hubungi-kami">Detail kontak</SeeAllLink>} />
            {/*
              Dua panel: kiri panel gelap brand (sapaan, kontak, tombol WhatsApp & petunjuk arah) dengan cahaya merah/emas;
              kanan peta Google Maps tersemat (lazy, tanpa API key). Di HP bertumpuk: info lalu peta.
            */}
            <div className="grid overflow-hidden rounded-[28px] ring-1 ring-line lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                <div className="relative isolate overflow-hidden bg-ink p-6 text-white sm:p-8 lg:p-10">
                    <span aria-hidden className="absolute -top-24 -left-20 -z-10 size-72 rounded-full bg-primary/50 blur-3xl" />
                    <span aria-hidden className="absolute -right-16 -bottom-24 -z-10 size-64 rounded-full bg-gold-strong/20 blur-3xl" />

                    <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">Layanan PTSP</p>
                    <p className="mt-2 max-w-md font-display text-2xl leading-snug font-semibold text-balance sm:text-[28px]">
                        Kami siap membantu para pencari keadilan.
                    </p>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-white/70">
                        Silakan hubungi <NoTranslate className="font-semibold text-white">{site.name}</NoTranslate> melalui kanal berikut.
                    </p>

                    <dl className="mt-8 grid gap-5 sm:grid-cols-2">
                        <ContactItem icon={<MapPin />} label="Alamat">
                            <a href={site.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                                {site.contact.address}
                            </a>
                        </ContactItem>
                        <ContactItem icon={<Phone />} label="Telepon">
                            {phones.length === 0 ? (
                                '-'
                            ) : (
                                <span className="flex flex-col gap-0.5">
                                    {phones.map((service) => (
                                        <span key={service.id}>
                                            {service.name}:{' '}
                                            <a href={`tel:${service.phone}`} className="font-semibold text-white hover:text-gold">
                                                {service.phone}
                                            </a>
                                        </span>
                                    ))}
                                </span>
                            )}
                        </ContactItem>
                        <ContactItem icon={<Mail />} label="Email">
                            <a href={`mailto:${site.contact.email}`} className="font-semibold break-all text-white hover:text-gold">
                                {site.contact.email}
                            </a>
                        </ContactItem>
                        <ContactItem icon={<Clock />} label="Jam pelayanan">
                            {site.workHours.map((row) => (
                                <span key={row.day} className="block">
                                    {row.day}: <span className="font-semibold text-white tabular-nums">{row.time}</span> WIB
                                </span>
                            ))}
                        </ContactItem>
                    </dl>

                    <div className="mt-8 flex flex-wrap gap-2">
                        <a
                            href={site.contact.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                        >
                            <MessageCircle className="size-4" aria-hidden /> WhatsApp PTSP
                        </a>
                        <a
                            href={site.contact.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white ring-1 ring-white/30 ring-inset transition-colors hover:bg-white hover:text-ink"
                        >
                            <MapPin className="size-4" aria-hidden /> Petunjuk arah
                        </a>
                    </div>
                </div>

                <div className="relative min-h-[320px] bg-surface-muted sm:min-h-[380px]">
                    {site.contact.mapsEmbedUrl ? (
                        <iframe
                            src={site.contact.mapsEmbedUrl}
                            title={`Peta lokasi ${site.name}`}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            allowFullScreen
                            className="absolute inset-0 size-full border-0"
                        />
                    ) : (
                        <a href={site.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-primary">
                            Buka di Google Maps
                        </a>
                    )}
                </div>
            </div>
        </section>
    );
}

function ContactItem({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
    return (
        <div className="flex gap-3">
            <dt className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold ring-1 ring-white/15 [&_svg]:size-[18px]">
                {icon}
                <span className="sr-only">{label}</span>
            </dt>
            <dd className="min-w-0 text-sm leading-relaxed text-white/75">
                <span className="mb-0.5 block text-[11px] font-semibold tracking-[0.12em] text-white/45 uppercase" aria-hidden>
                    {label}
                </span>
                {children}
            </dd>
        </div>
    );
}

function IntegrityZoneSection({ zones }: { zones: Props['integrityZones'] }) {
    return (
        <section id="zona-integritas" aria-labelledby="judul-zi">
            <SectionHeading id="judul-zi" title="Zona Integritas" action={<SeeAllLink href="/reformasi-birokrasi/zona-integritas">Selengkapnya</SeeAllLink>} />
            <div className="card p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-4 rounded-2xl bg-primary-soft p-4 sm:p-5">
                    <ShieldCheck className="size-8 shrink-0 text-primary" aria-hidden />
                    <p className="text-[13px] leading-relaxed text-fg">Berkomitmen mewujudkan Wilayah Bebas dari Korupsi (WBK) dan Wilayah Birokrasi Bersih dan Melayani (WBBM).</p>
                </div>
                <ul className="grid grid-cols-2 gap-2.5">
                    {zones.map((zone) => (
                        <li key={zone.id}>
                            <Link
                                href={`/reformasi-birokrasi/zona-integritas#${zone.slug}`}
                                className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-surface-muted px-3 py-2 text-[13px] font-medium text-fg transition-colors hover:bg-primary-soft hover:text-primary"
                            >
                                <span className="truncate">{zone.name}</span>
                                <ArrowRight className="size-3.5 shrink-0" aria-hidden />
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

function FaqSection({ faqs }: { faqs: FaqItem[] }) {
    return (
        <section id="faq" aria-labelledby="judul-faq">
            <SectionHeading id="judul-faq" title="Pertanyaan Umum" action={<SeeAllLink href="/faq">Semua FAQ</SeeAllLink>} />
            <FaqAccordion faqs={faqs} />
            <Link href="/jadwal-sidang" className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline">
                <CalendarDays className="size-4" aria-hidden /> Cek jadwal sidang lengkap
            </Link>
        </section>
    );
}

function HomePopup({ album }: { album: AlbumWithPhotos }) {
    const [open, setOpen] = useState(false);
    const photo: GalleryPhoto | null = album.items[0] ?? null;

    // Popup baru tampil setelah gambarnya berhasil dimuat, dan hanya sekali per sesi browser.
    useEffect(() => {
        if (!photo?.image) return;
        try {
            if (window.sessionStorage.getItem(POPUP_STORAGE_KEY) === String(album.id)) return;
        } catch {
            // Penyimpanan sesi tidak tersedia: tetap tampilkan.
        }
        const image = new Image();
        image.onload = () => setOpen(true);
        image.src = photo.image;
        return () => {
            image.onload = null;
        };
    }, [album.id, photo?.image]);

    const close = () => {
        setOpen(false);
        try {
            window.sessionStorage.setItem(POPUP_STORAGE_KEY, String(album.id));
        } catch {
            // Penyimpanan sesi tidak tersedia (mode privat): popup cukup ditutup.
        }
    };

    return <PopupNotice open={open} onClose={close} photo={photo} title={album.name} />;
}
