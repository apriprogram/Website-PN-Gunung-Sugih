import { router } from '@inertiajs/react';
import { ArrowRight, BarChart3, CalendarRange, ChartColumn, ChartLine, ChevronLeft, ChevronRight, ClipboardCheck, Clock, ExternalLink, Globe, Search } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useEffect, useId, useState } from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { formatPercent, formatScore, quarterLabel, type ServiceIndexData } from '@/lib/service-index';
import { GradeBadge, QuarterBars, TrendBadge } from '@/components/site/service-index-charts';
import { formatNumber } from '@/lib/format';

import { CoverImage } from './cover-image';
import { translatePage } from './google-translate';
import { MaybeNoTranslate, NoTranslate } from './no-translate';
import { Lightbox } from './overlays';
import { SmartLink } from './smart-link';
import { SocialLinks } from './social-links';
import type { AlbumWithPhotos, SiteShared, VisitorStats } from './types';

/** Kartu widget sidebar: bingkai tipis tanpa bayangan, judul Poppins + label kecil di kanan, ruang dalam lega. */
export function Widget({ title, caption, icon, children, className }: { title: string; caption?: string; icon?: ReactNode; children: ReactNode; className?: string }) {
    const id = useId();
    return (
        <section aria-labelledby={id} className={cn('card relative p-4 sm:p-6', className)}>
            <div className="mb-3.5 flex items-center justify-between gap-3 sm:mb-5">
                <h2 id={id} className="flex items-center gap-2 font-display text-[13px] font-semibold sm:text-[13.5px] tracking-tight text-fg">
                    {icon && <span className="text-primary [&_svg]:size-3.5">{icon}</span>}
                    {title}
                </h2>
                {caption && <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-muted sm:px-2.5 sm:text-[11px]">{caption}</span>}
            </div>
            {children}
        </section>
    );
}

export function TranslateWidget() {
    const [language, setLanguage] = useState<'id' | 'en'>('id');
    const [loading, setLoading] = useState(false);

    const choose = async (next: 'id' | 'en') => {
        setLanguage(next);
        setLoading(true);
        try {
            await translatePage(next);
        } catch {
            setLanguage('id');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Widget title="Alih Bahasa" caption="Language" icon={<Globe />}>
            <div className="grid grid-cols-2 gap-1 rounded-full bg-surface-muted p-1" role="group" aria-label="Pilih bahasa">
                {(
                    [
                        ['id', 'Indonesia'],
                        ['en', 'English'],
                    ] as const
                ).map(([value, label]) => (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={language === value}
                        disabled={loading}
                        onClick={() => choose(value)}
                        className={cn(
                            'h-8 rounded-full text-[12px] font-semibold sm:h-10 sm:text-[13px] transition-colors disabled:opacity-70',
                            language === value ? 'bg-primary text-white' : 'text-muted hover:text-fg',
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <p className="mt-2 text-[11px] text-subtle sm:text-[12px]">Terjemahan otomatis oleh Google Translate.</p>
        </Widget>
    );
}

export function SearchWidget({ initial = '' }: { initial?: string }) {
    const [term, setTerm] = useState(initial);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get('/pencarian', term.trim() ? { q: term.trim() } : {});
    };

    return (
        <Widget title="Pencarian" caption="Search" icon={<Search />}>
            <form role="search" onSubmit={submit} className="flex gap-2">
                <Input
                    type="search"
                    name="q"
                    value={term}
                    onChange={(event) => setTerm(event.target.value)}
                    placeholder="Cari berita, pengumuman…"
                    aria-label="Kata kunci pencarian"
                    className="h-9 min-w-0 flex-1 rounded-full px-3.5 !text-[12px] sm:h-11 sm:px-4 sm:!text-[13px]"
                />
                <button type="submit" aria-label="Cari" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:size-11 transition-colors hover:bg-primary-hover">
                    <Search className="size-4 sm:size-[18px]" aria-hidden />
                </button>
            </form>
        </Widget>
    );
}

export function WorkHoursWidget({ hours }: { hours: SiteShared['workHours'] }) {
    return (
        <Widget title="Jam Kerja Pengadilan & PTSP" caption="WIB" icon={<Clock />}>
            <dl className="divide-y divide-line">
                {hours.map((row) => (
                    <div key={row.day} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0 sm:py-2.5">
                        <dt className="text-[12px] text-muted sm:text-[13px]">{row.day}</dt>
                        <dd className="text-[12px] font-semibold text-fg tabular-nums sm:text-sm">{row.time}</dd>
                    </div>
                ))}
            </dl>
        </Widget>
    );
}

export function RelatedLinksWidget({ links }: { links: SiteShared['relatedLinks'] }) {
    return (
        <Widget title="Tautan Website" caption="Resmi" icon={<ExternalLink />}>
            <ul className="-mx-2 flex flex-col">
                {links.map((link) => (
                    <li key={link.url}>
                        <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex min-h-14 items-center gap-3 rounded-xl px-2 py-1.5 text-[13px] font-medium text-fg transition-colors hover:bg-surface-muted hover:text-primary"
                        >
                            {link.logo && (
                                <span className="flex size-10 shrink-0 items-center justify-center">
                                    <img src={link.logo} alt="" width={30} height={38} loading="lazy" className="h-full w-auto object-contain" />
                                </span>
                            )}
                            <NoTranslate className="min-w-0 flex-1">{link.label}</NoTranslate>
                            <ExternalLink className="size-3.5 text-subtle group-hover:text-primary" aria-hidden />
                        </a>
                    </li>
                ))}
            </ul>
        </Widget>
    );
}

export function SocialWidget({ social }: { social: SiteShared['social'] }) {
    return (
        <Widget title="Media Sosial" caption="Ikuti" icon={<Globe />}>
            <SocialLinks social={social} variant="light" />
        </Widget>
    );
}

/**
 * Statistik situs: total, hari ini, online + kolom 7 hari terakhir (satu seri, satu warna).
 * Setiap kolom punya tooltip saat hover/fokus dan tabel tersembunyi untuk pembaca layar.
 */
export function VisitorStatsWidget({ stats }: { stats: VisitorStats }) {
    const peak = Math.max(1, ...stats.history.map((day) => day.count));
    const [active, setActive] = useState<number | null>(null);
    const lastIndex = stats.history.length - 1;

    return (
        <Widget title="Statistik Situs" caption="7 Hari">
            <p className="text-xs text-muted">Total kunjungan</p>
            <p className="font-display text-[28px] leading-tight font-semibold tracking-tight text-fg tabular-nums">{formatNumber(stats.total)}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-surface-muted px-2.5 py-1 text-muted">
                    Hari ini <b className="font-semibold text-fg tabular-nums">{formatNumber(stats.today)}</b>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-success">
                    <span className="size-1.5 rounded-full bg-success" aria-hidden />
                    Online <b className="font-semibold tabular-nums">{formatNumber(stats.online)}</b>
                </span>
            </div>

            <div className="relative mt-5" aria-hidden>
                <div className="flex h-28 items-end justify-between gap-1 border-b border-line">
                    {stats.history.map((day, index) => {
                        const height = Math.max(2, Math.round((day.count / peak) * 100));
                        return (
                            <div
                                key={day.date}
                                className="relative flex h-full flex-1 cursor-default items-end justify-center"
                                onMouseEnter={() => setActive(index)}
                                onMouseLeave={() => setActive(null)}
                            >
                                {(index === lastIndex || active === index) && (
                                    <span className="absolute left-1/2 -translate-x-1/2 text-[11px] font-semibold whitespace-nowrap text-fg tabular-nums" style={{ bottom: `calc(${height}% + 4px)` }}>
                                        {formatNumber(day.count)}
                                    </span>
                                )}
                                <span
                                    className={cn('block w-full max-w-6 rounded-t-[4px] bg-primary transition-opacity', active !== null && active !== index && 'opacity-40')}
                                    style={{ height: `${height}%` }}
                                />
                            </div>
                        );
                    })}
                </div>
                <div className="mt-1.5 flex justify-between gap-1">
                    {stats.history.map((day) => (
                        <span key={day.date} className="flex-1 text-center text-[10px] text-subtle tabular-nums">
                            {day.label}
                        </span>
                    ))}
                </div>
            </div>

            <table className="sr-only">
                <caption>Jumlah pengunjung 7 hari terakhir</caption>
                <thead>
                    <tr>
                        <th scope="col">Tanggal</th>
                        <th scope="col">Pengunjung</th>
                    </tr>
                </thead>
                <tbody>
                    {stats.history.map((day) => (
                        <tr key={day.date}>
                            <td>{day.label}</td>
                            <td>{day.count}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Widget>
    );
}

/**
 * Satu album Info Grafis (posisi "Beranda"/"Sidebar": brosur, jadwal, jam pelayanan, dsb.) sebagai kartu sendiri:
 * judul = nama album, geser foto dengan panah, klik untuk memperbesar.
 */
export function AlbumWidget({ album }: { album: AlbumWithPhotos }) {
    const id = useId();
    const [photoIndex, setPhotoIndex] = useState(0);
    const [viewer, setViewer] = useState<number | null>(null);

    const total = album.items.length;
    useAutoAdvance(total, viewer !== null, setPhotoIndex);
    const photo = album.items[Math.min(photoIndex, total - 1)];
    if (!photo) return null;

    const navClass =
        'flex size-10 items-center justify-center rounded-full text-white ring-1 ring-white/80 ring-inset backdrop-blur-[2px] transition-colors hover:bg-white hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

    return (
        <section aria-labelledby={id} className="card relative overflow-hidden p-0">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
                <h2 id={id} className="font-display text-[13px] font-semibold tracking-tight text-fg sm:text-[15px]">
                    {album.name}
                </h2>
                <span className="shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-muted tabular-nums sm:px-3 sm:text-[12px]">
                    {total > 1 ? `${photoIndex + 1}/${total}` : 'Info Grafis'}
                </span>
            </div>
            <div className="relative">
                <button type="button" onClick={() => setViewer(photoIndex)} className="block w-full bg-surface-muted" aria-label={`Perbesar foto ${photo.title ?? album.name}`}>
                    <CoverImage key={photo.id} src={photo.image} alt={photo.title ?? album.name} className="widget-photo-in aspect-[4/5] w-full" />
                </button>
                <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-ink/60 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-5 pb-4 sm:px-6">
                    <SmartLink href={album.url} className="group inline-flex items-center gap-2 truncate text-[14px] font-medium text-white drop-shadow hover:underline">
                        Lihat semua <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </SmartLink>
                    {total > 1 && (
                        <div className="flex shrink-0 gap-1.5">
                            <button type="button" aria-label={`Foto sebelumnya di ${album.name}`} onClick={() => setPhotoIndex((photoIndex - 1 + total) % total)} className={navClass}>
                                <ChevronLeft className="size-4" />
                            </button>
                            <button type="button" aria-label={`Foto berikutnya di ${album.name}`} onClick={() => setPhotoIndex((photoIndex + 1) % total)} className={navClass}>
                                <ChevronRight className="size-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
            <Lightbox photos={album.items} index={viewer} onIndexChange={setViewer} title={album.name} />
        </section>
    );
}

/** "Indeks Pelayanan Publik": tautan survei & laporan indeks + album hasil survei (bila ada). */
export function ServiceIndexWidget({ links, album, data }: { links: { label: string; url: string; external: boolean }[]; album: AlbumWithPhotos | null; data?: ServiceIndexData }) {
    const [viewer, setViewer] = useState<number | null>(null);
    const [photoIndex, setPhotoIndex] = useState(0);
    const total = album?.items.length ?? 0;
    useAutoAdvance(total, viewer !== null, setPhotoIndex);
    const cover = album?.items[Math.min(photoIndex, Math.max(total - 1, 0))] ?? null;


    return (
        <Widget title="Indeks Pelayanan Publik" caption={total > 1 ? `${photoIndex + 1}/${total}` : undefined} icon={<BarChart3 />}>
            {data?.hasData && <ServiceIndexStats data={data} />}
            {!cover && !data?.hasData && <CoverImage src={null} alt="Belum ada data Indeks Pelayanan Publik" className="mb-3 aspect-[4/5] w-full rounded-2xl" />}
            {album && cover && (
                <>
                    <button type="button" onClick={() => setViewer(photoIndex)} className="group relative block w-full overflow-hidden rounded-2xl bg-surface-muted" aria-label={`Perbesar foto ${cover.title ?? album.name}`}>
                        <CoverImage key={cover.id} src={cover.image} alt={cover.title ?? album.name} className="widget-photo-in aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
                    </button>
                    <div className="mt-3 mb-2 flex items-center justify-between gap-2">
                        <SmartLink href={album.url} className="group inline-flex items-center gap-1.5 truncate text-[13px] font-semibold text-primary hover:underline">
                            Lihat semua <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
                        </SmartLink>
                        {total > 1 && (
                            <div className="flex shrink-0 gap-1">
                                <button
                                    type="button"
                                    aria-label={`Foto sebelumnya di ${album.name}`}
                                    onClick={() => setPhotoIndex((photoIndex - 1 + total) % total)}
                                    className="flex size-9 items-center justify-center rounded-full text-muted ring-1 ring-line ring-inset hover:bg-surface-muted hover:text-fg"
                                >
                                    <ChevronLeft className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    aria-label={`Foto berikutnya di ${album.name}`}
                                    onClick={() => setPhotoIndex((photoIndex + 1) % total)}
                                    className="flex size-9 items-center justify-center rounded-full text-muted ring-1 ring-line ring-inset hover:bg-surface-muted hover:text-fg"
                                >
                                    <ChevronRight className="size-4" />
                                </button>
                            </div>
                        )}
                    </div>
                    <Lightbox photos={album.items} index={viewer} onIndexChange={setViewer} title={album.name} />
                </>
            )}
            <ul className="-mx-2 flex flex-col">
                {links.map((link) => (
                    <li key={link.url}>
                        <SmartLink
                            href={link.url}
                            newTab={link.external}
                            className="group flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 text-[13px] font-medium text-fg transition-colors hover:bg-surface-muted hover:text-primary"
                        >
                            <MaybeNoTranslate label={link.label} />
                            {link.external ? <ExternalLink className="size-3.5 shrink-0 text-subtle group-hover:text-primary" aria-hidden /> : <ChevronRight className="size-3.5 shrink-0 text-subtle group-hover:text-primary" aria-hidden />}
                        </SmartLink>
                    </li>
                ))}
            </ul>
        </Widget>
    );
}

const SOCIAL_NETWORKS = {
    facebook: { label: 'Facebook', icon: 'fa-brands fa-facebook-f' },
    instagram: { label: 'Instagram', icon: 'fa-brands fa-instagram' },
    youtube: { label: 'YouTube', icon: 'fa-brands fa-youtube' },
    twitter: { label: 'X', icon: 'fa-brands fa-x-twitter' },
} as const;

/** Nama akun dari URL profil, mis. instagram.com/pngunungsugih → @pngunungsugih. */
function accountName(url: string): string {
    try {
        const segment = new URL(url).pathname.split('/').filter(Boolean)[0] ?? '';
        if (!segment) return new URL(url).hostname.replace(/^www\./, '');
        return segment.startsWith('@') ? segment : `@${segment}`;
    } catch {
        return url;
    }
}

/** "Tautan Sosial Media Pengadilan": logo + nama akun dari tabel `sosial_media`. */
export function SocialAccountsWidget({ social }: { social: SiteShared['social'] }) {
    const entries = (Object.keys(SOCIAL_NETWORKS) as (keyof typeof SOCIAL_NETWORKS)[]).filter((network) => social[network]);

    return (
        <Widget title="Sosial Media Pengadilan" caption="Ikuti" icon={<Globe />}>
            {entries.length === 0 ? (
                <p className="text-[13px] text-muted">Akun media sosial belum tersedia.</p>
            ) : (
                <ul className="-mx-2 flex flex-col gap-1">
                    {entries.map((network) => {
                        const { label, icon } = SOCIAL_NETWORKS[network];
                        const url = social[network] ?? '';
                        return (
                            <li key={network}>
                                <a href={url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-surface-muted">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                                        <i className={icon} aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-[11px] text-muted">{label}</span>
                                        <span className="block truncate text-[13px] font-semibold text-fg group-hover:text-primary">{accountName(url)}</span>
                                    </span>
                                    <ExternalLink className="size-3.5 shrink-0 text-subtle" aria-hidden />
                                </a>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Widget>
    );
}

/** Ganti foto widget otomatis tiap 5 detik bila foto lebih dari satu (berhenti saat foto diperbesar). */
function useAutoAdvance(total: number, paused: boolean, setIndex: (update: (index: number) => number) => void) {
    useEffect(() => {
        if (total < 2 || paused) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = window.setInterval(() => setIndex((index) => (index + 1) % total), 5000);
        return () => window.clearInterval(timer);
    }, [total, paused, setIndex]);
}

/** Ringkasan grafik IKM/IPAK/SPKP di widget: tab jenis, nilai terbaru + tren, batang TW I–IV tahun berjalan. */
function ServiceIndexStats({ data }: { data: ServiceIndexData }) {
    const available = data.types.filter((t) => t.latest);
    const [active, setActive] = useState(available[0]?.key);
    const type = available.find((t) => t.key === active) ?? available[0];
    if (!type?.latest) return null;
    const latest = type.latest;

    return (
        <div className="mb-4">
            {available.length > 1 && (
                <div className="mb-3 flex gap-1 rounded-full bg-surface-muted p-1" role="tablist" aria-label="Jenis indeks">
                    {available.map((t) => (
                        <button
                            key={t.key}
                            type="button"
                            role="tab"
                            aria-selected={t.key === type.key}
                            onClick={() => setActive(t.key)}
                            className={cn('h-7 flex-1 rounded-full text-[12px] font-semibold transition-colors', t.key === type.key ? 'bg-surface text-primary shadow-sm' : 'text-muted hover:text-fg')}
                        >
                            {t.short}
                        </button>
                    ))}
                </div>
            )}
            <div className="rounded-2xl bg-primary-soft/60 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-primary uppercase">
                    <ChartColumn className="size-3.5" aria-hidden /> {type.label}
                </p>
                <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                    <span className="font-display text-3xl font-semibold text-fg">{formatScore(latest.score)}</span>
                    <span className="text-[13px] text-muted">/ {formatPercent(latest.percent)}</span>
                </div>
                <p className="mt-0.5 text-[12px] text-muted">
                    <CalendarRange className="mr-1 inline size-3 align-[-2px]" aria-hidden />
                    {quarterLabel(latest.quarter)} {latest.year}
                    {latest.respondents !== null && ` · ${latest.respondents} responden`}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <GradeBadge entry={latest} />
                    <TrendBadge latest={latest} previous={type.previous} className="text-[11px]" />
                </div>
                <QuarterBars entries={type.entries} year={latest.year} compact className="mt-4" />
            </div>
            <div className="mt-3 flex gap-2">
                <SmartLink href="/indeks-pelayanan-publik" className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-full bg-primary text-[12px] font-semibold text-white transition-colors hover:bg-primary/90">
                    <ChartLine className="size-3.5" aria-hidden /> Lihat grafik lengkap
                </SmartLink>
                {type.surveyUrl && (
                    <SmartLink href={type.surveyUrl} newTab className="inline-flex h-9 items-center justify-center gap-1 rounded-full px-4 text-[12px] font-semibold text-fg ring-1 ring-line ring-inset transition-colors hover:text-primary">
                        <ClipboardCheck className="size-3.5" aria-hidden /> Isi survei
                    </SmartLink>
                )}
            </div>
        </div>
    );
}
