import { Link } from '@inertiajs/react';
import { ArrowUpRight, CalendarDays, ChevronRight, Clock, Eye, Globe, Landmark, Megaphone, Scale } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { formatDate, formatNumber } from '@/lib/format';

import type { Feed, FeedItem, PostCard } from './types';

type Tone = 'gold' | 'primary' | 'ink';

/** Palet ikon: merah lembut untuk PN Gunung Sugih & MA, abu untuk Badilum (tanpa emas/ink di luar hero). */
const iconTones: Record<Tone, string> = {
    gold: 'bg-primary-soft text-primary',
    primary: 'bg-primary-soft text-primary',
    ink: 'bg-surface-muted text-fg',
};

/**
 * Baris pengumuman: ikon kecil di kiri, judul tebal, meta, panah kanan. Tanpa bingkai sendiri — daftar
 * pembungkusnya (`ANNOUNCEMENT_LIST`) yang memberi satu bingkai dengan garis pemisah antarbaris.
 */
function AnnouncementLine({ href, external, title, meta, tone, icon }: { href: string; external?: boolean; title: string; meta: ReactNode; tone: Tone; icon: ReactNode }) {
    const className = 'group flex min-h-[76px] items-center gap-4 px-4 py-4 transition-colors hover:bg-surface-muted sm:px-5';
    const content = (
        <>
            <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl [&_svg]:size-[18px]', iconTones[tone])}>{icon}</span>
            <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                <span className="min-w-0">
                    <span className="line-clamp-2 text-sm leading-snug font-semibold text-fg transition-colors group-hover:text-primary">{title}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">{meta}</span>
                </span>
                {external ? (
                    <ArrowUpRight className="size-4 shrink-0 text-subtle transition-colors group-hover:text-primary" aria-hidden />
                ) : (
                    <ChevronRight className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
                )}
            </span>
        </>
    );

    return external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
            {content}
        </a>
    ) : (
        <Link href={href} className={className}>
            {content}
        </Link>
    );
}

function MetaItem({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <span className="inline-flex items-center gap-1.5">
            <span className="text-subtle [&_svg]:size-3.5" aria-hidden>
                {icon}
            </span>
            {children}
        </span>
    );
}

/** Kelas daftar pembungkus baris pengumuman: satu bingkai tipis dengan garis pemisah. */
export const ANNOUNCEMENT_LIST = 'card flex flex-col divide-y divide-line overflow-hidden';

/** Pengumuman PN Gunung Sugih (tb_post). */
export function LocalAnnouncementLine({ post }: { post: PostCard }) {
    return (
        <AnnouncementLine
            href={post.url}
            title={post.title}
            tone="gold"
            icon={<Megaphone />}
            meta={
                <>
                    <MetaItem icon={<Clock />}>Diterbitkan: {formatDate(post.date)}</MetaItem>
                    <MetaItem icon={<Eye />}>Dibaca: {formatNumber(post.hits)} kali</MetaItem>
                </>
            }
        />
    );
}

/** Pengumuman dari RSS Mahkamah Agung / Badilum. */
export function FeedAnnouncementLine({ item, tone, sourceLabel }: { item: FeedItem; tone: Tone; sourceLabel: string }) {
    return (
        <AnnouncementLine
            href={item.link}
            external
            title={item.title}
            tone={tone}
            icon={tone === 'ink' ? <Scale /> : <Landmark />}
            meta={
                <>
                    {item.date && <MetaItem icon={<Clock />}>Diterbitkan: {formatDate(item.date)}</MetaItem>}
                    <MetaItem icon={<Globe />}>{sourceLabel}</MetaItem>
                </>
            }
        />
    );
}

/** Pesan bila feed gagal dimuat: arahkan ke situs sumber. */
export function FeedUnavailable({ feed, className }: { feed: Pick<Feed, 'source' | 'sourceLabel'>; className?: string }) {
    return (
        <div className={cn('rounded-2xl bg-surface-muted px-4 py-5 text-center text-[13px] text-muted', className)}>
            Gagal memuat data terbaru.{' '}
            <a href={feed.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                Buka {feed.sourceLabel}
            </a>
        </div>
    );
}

/** Kartu RSS: header ikon + judul + badge "5 terbaru", daftar bernomor dengan tanggal, tautan sumber. */
export function FeedCard({ feed, kind }: { feed: Feed; kind: 'berita' | 'pengumuman' }) {
    const items = feed.items ?? [];
    // Logo lembaga sumber (Mahkamah Agung untuk MA & Badilum, PT Tanjung Karang untuk PT).
    const logo = feed.key === 'pengumuman-pt' ? '/assets/images/tautan/logo-pt-tanjung-karang.webp' : '/assets/images/tautan/logo-mahkamah-agung.webp';

    return (
        <section className="card flex flex-col overflow-hidden" aria-label={feed.title}>
            <header className="flex items-center gap-3 border-b border-line px-5 py-4">
                <img src={logo} alt="" width={40} height={48} loading="lazy" className="h-11 w-auto shrink-0 object-contain" />
                <div className="min-w-0">
                    <h3 className="font-display text-[15px] leading-tight font-semibold text-fg">{feed.title}</h3>
                    <span className="text-[11px] font-medium text-muted">{feed.items ? `${items.length} ${kind} terbaru` : 'RSS'}</span>
                </div>
            </header>
            <div className="flex-1 p-2">
                {feed.items === null ? (
                    <FeedUnavailable feed={feed} className="m-2" />
                ) : items.length === 0 ? (
                    <p className="px-3 py-5 text-center text-[13px] text-muted">Belum ada {kind}.</p>
                ) : (
                    <ol className="flex flex-col">
                        {items.map((item, index) => (
                            <li key={`${item.link}-${index}`}>
                                <a href={item.link} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-muted">
                                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-[11px] font-semibold text-muted tabular-nums">{index + 1}</span>
                                    <span className="min-w-0 flex-1">
                                        <span className="line-clamp-2 text-[13px] leading-snug font-medium text-fg group-hover:text-primary">{item.title}</span>
                                        {item.date && (
                                            <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-subtle">
                                                <CalendarDays className="size-3" aria-hidden /> {formatDate(item.date)}
                                            </span>
                                        )}
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ol>
                )}
            </div>
            <footer className="border-t border-line px-5 py-3">
                <a href={feed.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                    <Globe className="size-3.5" aria-hidden /> {feed.sourceLabel}
                </a>
            </footer>
        </section>
    );
}

/** Kerangka pemuatan untuk konten yang dimuat belakangan (RSS, jadwal sidang). */
export function LoadingLines({ rows = 4, className }: { rows?: number; className?: string }) {
    return (
        <div className={cn('card flex flex-col divide-y divide-line overflow-hidden', className)} aria-busy="true" aria-label="Memuat">
            {Array.from({ length: rows }, (_, index) => (
                <div key={index} className="flex h-[76px] items-center gap-4 px-5">
                    <span className="size-10 shrink-0 animate-pulse rounded-xl bg-surface-muted" />
                    <span className="h-4 flex-1 animate-pulse rounded-full bg-surface-muted" />
                </div>
            ))}
        </div>
    );
}
