import { Link } from '@inertiajs/react';
import { ArrowRight, ChevronLeft, ChevronRight, Eye, Megaphone, Paperclip } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';

import { cn } from '@/lib/cn';
import { formatDate, formatNumber } from '@/lib/format';

import { CoverImage } from './cover-image';
import type { PostCard } from './types';
import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

/**
 * Kartu berita/artikel tanpa bingkai: gambar 16:10 bersudut membulat, kategori & tanggal, judul, ringkasan.
 * Seluruh kartu dapat diklik; hover cukup mengubah warna judul & memperbesar gambar sedikit.
 */
export function NewsCard({ post, headingLevel = 'h3', priority = false }: { post: PostCard; headingLevel?: 'h2' | 'h3'; priority?: boolean }) {
    const Heading = headingLevel;

    return (
        <article className="group relative flex flex-col">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-surface-muted">
                <CoverImage src={post.image} alt="" loading={priority ? 'eager' : 'lazy'} className="size-full transition-transform duration-500 group-hover:scale-[1.03]" />
            </div>
            <div className="flex flex-1 flex-col gap-2 pt-4">
                <PostMeta post={post} />
                <Heading className="font-display text-[13.5px] leading-snug font-semibold text-fg sm:text-base">
                    <Link href={post.url} className="line-clamp-3 transition-colors group-hover:text-primary after:absolute after:inset-0 after:content-['']">
                        {post.title}
                    </Link>
                </Heading>
                {post.excerpt && <p className="line-clamp-2 text-[13px] leading-relaxed text-muted">{post.excerpt}</p>}
            </div>
        </article>
    );
}

const FEATURED_AUTOPLAY_MS = 6000;

/**
 * Kartu berita besar (sorotan): berita terbaru bergantian otomatis dari yang terbaru ke yang lebih lama.
 * Gaya sama dengan NewsCard (tanpa bingkai, gambar membulat, meta kategori · tanggal · dilihat) tetapi lebih besar:
 * desktop gambar kiri 16:10 + teks kanan; HP bertumpuk. Berhenti saat kursor/fokus di kartu & bila "kurangi gerakan".
 */
export function FeaturedNews({ posts }: { posts: PostCard[] }) {
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);
    const reducedMotion = usePrefersReducedMotion();
    const total = posts.length;
    const autoplay = total > 1 && !reducedMotion;

    useEffect(() => {
        if (!autoplay || paused) return;
        const timer = window.setTimeout(() => setCurrent((index) => (index + 1) % total), FEATURED_AUTOPLAY_MS);
        return () => window.clearTimeout(timer);
    }, [current, paused, autoplay, total]);

    if (total === 0) return null;
    const go = (index: number) => setCurrent(((index % total) + total) % total);

    return (
        <div
            className="relative"
            aria-roledescription="carousel"
            aria-label="Berita sorotan"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={(event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && setPaused(false)}
        >
            <div className="grid">
                {posts.map((post, index) => {
                    const active = index === current;
                    return (
                        <article
                            key={post.id}
                            aria-roledescription="slide"
                            aria-label={`${index + 1} dari ${total}`}
                            aria-hidden={!active}
                            inert={!active}
                            className={cn(
                                'group relative col-start-1 row-start-1 grid gap-5 transition-opacity duration-500 motion-reduce:transition-none lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-8',
                                active ? 'opacity-100' : 'pointer-events-none opacity-0',
                            )}
                        >
                            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-surface-muted">
                                <CoverImage src={post.image} alt="" loading={index === 0 ? 'eager' : 'lazy'} className="size-full transition-transform duration-700 group-hover:scale-[1.03]" />
                            </div>
                            <div className="flex flex-col gap-3">
                                <span className="inline-flex w-fit items-center rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-primary uppercase">Berita terbaru</span>
                                <PostMeta post={post} />
                                <h3 className="font-display text-[15.5px] leading-snug font-semibold text-balance text-fg sm:text-2xl lg:text-[26px]">
                                    <Link href={post.url} className="line-clamp-3 transition-colors group-hover:text-primary after:absolute after:inset-0 after:content-['']">
                                        {post.title}
                                    </Link>
                                </h3>
                                {post.excerpt && <p className="line-clamp-3 text-[12.5px] leading-relaxed text-muted sm:text-[15px]">{post.excerpt}</p>}
                                <span className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary">
                                    Baca selengkapnya <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                                </span>
                            </div>
                        </article>
                    );
                })}
            </div>

            {total > 1 && (
                <div className="relative z-10 mt-5 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-8">
                <div className="flex items-center gap-3 lg:col-start-2">
                    <div className="flex min-w-0 flex-1 items-center gap-1" role="group" aria-label="Pilih berita sorotan">
                        {posts.map((post, index) => (
                            <button key={post.id} type="button" onClick={() => go(index)} aria-label={`Berita ${index + 1}: ${post.title}`} aria-current={index === current ? 'true' : undefined} className="group/dot flex h-6 min-w-0 flex-1 items-center">
                                <span className={cn('relative block h-[3px] w-full overflow-hidden rounded-full', index < current ? 'bg-primary/60' : 'bg-line-strong group-hover/dot:bg-subtle')}>
                                    {index === current && (
                                        <span
                                            key={current}
                                            className={cn('absolute inset-0 origin-left rounded-full bg-primary', autoplay && 'hero-progress', paused && 'hero-progress--paused')}
                                            style={{ '--autoplay': `${FEATURED_AUTOPLAY_MS}ms` } as CSSProperties}
                                        />
                                    )}
                                </span>
                            </button>
                        ))}
                    </div>
                    <button type="button" onClick={() => go(current - 1)} aria-label="Berita sebelumnya" className="flex size-9 shrink-0 items-center justify-center rounded-full text-fg ring-1 ring-line-strong ring-inset transition-colors hover:bg-primary hover:text-white hover:ring-primary">
                        <ChevronLeft className="size-4" />
                    </button>
                    <button type="button" onClick={() => go(current + 1)} aria-label="Berita berikutnya" className="flex size-9 shrink-0 items-center justify-center rounded-full text-fg ring-1 ring-line-strong ring-inset transition-colors hover:bg-primary hover:text-white hover:ring-primary">
                        <ChevronRight className="size-4" />
                    </button>
                </div>
                </div>
            )}
        </div>
    );
}

/** Meta kartu berita: kategori · tanggal · ikon mata + jumlah dilihat. */
function PostMeta({ post }: { post: PostCard }) {
    return (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <span className="font-semibold text-primary">{post.categoryLabel}</span>
            <span aria-hidden className="text-line-strong">
                •
            </span>
            <time dateTime={post.date ?? undefined}>{formatDate(post.date)}</time>
            <span aria-hidden className="text-line-strong">
                •
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums" title={`Dilihat ${formatNumber(post.hits)} kali`}>
                <Eye className="size-3.5" aria-hidden />
                <span className="sr-only">Dilihat</span>
                {formatNumber(post.hits)}
            </span>
        </div>
    );
}

/** Baris pengumuman: ikon, judul, kategori, tanggal, tanda lampiran. */
export function AnnouncementRow({ post, showExcerpt = false, className }: { post: PostCard; showExcerpt?: boolean; className?: string }) {
    return (
        <Link href={post.url} className={cn('group flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-surface-muted sm:gap-4', className)}>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Megaphone className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-sm leading-snug font-semibold text-fg transition-colors group-hover:text-primary">{post.title}</span>
                {showExcerpt && post.excerpt && <span className="mt-1 line-clamp-2 block text-[13px] text-muted">{post.excerpt}</span>}
                <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                    <span className="font-medium text-fg/80">{post.categoryLabel}</span>
                    <span aria-hidden>·</span>
                    <time dateTime={post.date ?? undefined}>{formatDate(post.date)}</time>
                    {post.attachment && (
                        <>
                            <span aria-hidden>·</span>
                            <span className="inline-flex items-center gap-1">
                                <Paperclip className="size-3" aria-hidden />
                                Lampiran {post.attachment.extension.toUpperCase()}
                            </span>
                        </>
                    )}
                    {showExcerpt && (
                        <>
                            <span aria-hidden>·</span>
                            <span className="inline-flex items-center gap-1">
                                <Eye className="size-3" aria-hidden />
                                {formatNumber(post.hits)} kali dibaca
                            </span>
                        </>
                    )}
                </span>
            </span>
            <ChevronRight className="mt-2.5 size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
        </Link>
    );
}
