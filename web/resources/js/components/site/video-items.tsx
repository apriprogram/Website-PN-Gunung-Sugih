import { ChevronLeft, ChevronRight, Play, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';

import type { VideoItem } from './types';

/** Kartu video tanpa bingkai (senada kartu berita): thumbnail YouTube bersudut membulat + tombol putar, judul di bawah. */
export function VideoCard({ video, onPlay, className }: { video: VideoItem; onPlay: (video: VideoItem) => void; className?: string }) {
    return (
        <button type="button" onClick={() => onPlay(video)} className={cn('group relative flex flex-col rounded-2xl text-left', className)}>
            <span className="relative block aspect-video overflow-hidden rounded-2xl bg-surface-muted">
                <img src={video.thumbnail} alt="" loading="lazy" decoding="async" className="size-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03]" />
                <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-primary text-white transition-transform group-hover:scale-110">
                        <Play className="ml-0.5 size-5 fill-current" aria-hidden />
                    </span>
                </span>
            </span>
            <span className="flex flex-1 flex-col gap-1 pt-3">
                <span className="line-clamp-2 text-sm leading-snug font-semibold text-fg group-hover:text-primary">{video.title}</span>
                {video.date && <span className="text-xs text-muted">{formatDate(video.date)}</span>}
                <span className="sr-only">Putar video</span>
            </span>
        </button>
    );
}

/** Deretan video yang dapat digeser (scroll-snap) dengan tombol panah di desktop. */
export function VideoCarousel({ videos, onPlay, compact = false }: { videos: VideoItem[]; onPlay: (video: VideoItem) => void; compact?: boolean }) {
    const track = useRef<HTMLDivElement>(null);

    const scroll = (direction: 1 | -1) => {
        const element = track.current;
        if (!element) return;
        element.scrollBy({ left: direction * Math.max(element.clientWidth * 0.8, 280), behavior: 'smooth' });
    };

    return (
        <div className="relative">
            <div ref={track} className="no-scrollbar relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0" tabIndex={0} aria-label="Daftar video">
                {videos.map((video) => (
                    <VideoCard key={video.id} video={video} onPlay={onPlay} className={cn('w-[78%] shrink-0 snap-start', compact ? 'sm:w-[calc((100%-1rem)/2)] xl:w-[calc((100%-2rem)/3)]' : 'sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]')} />
                ))}
            </div>
            {videos.length > (compact ? 2 : 3) && (
                <div className="mt-4 hidden justify-end gap-2 sm:flex">
                    <IconButton label="Video sebelumnya" icon={<ChevronLeft />} size="md" bordered onClick={() => scroll(-1)} />
                    <IconButton label="Video berikutnya" icon={<ChevronRight />} size="md" bordered onClick={() => scroll(1)} />
                </div>
            )}
        </div>
    );
}

const prefersLight = () =>
    typeof window !== 'undefined' &&
    (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true);

/** Kirim perintah ke pemutar YouTube (enablejsapi=1) tanpa memuat skrip API tambahan. */
function ytCommand(frame: HTMLIFrameElement | null, func: 'playVideo' | 'pauseVideo') {
    frame?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');
}

/**
 * Satu video utama besar + daftar video lain. Agar ringan:
 * - iframe YouTube baru dimuat saat bagian ini terlihat (sebelumnya hanya thumbnail);
 * - diputar otomatis tanpa suara, dijeda saat keluar layar/tab disembunyikan, lanjut saat terlihat lagi;
 * - tidak autoplay bila pengguna memilih kurangi gerak / hemat data (cukup klik untuk memutar).
 */
export function FeaturedVideos({ videos }: { videos: VideoItem[] }) {
    const [active, setActive] = useState(0);
    const [load, setLoad] = useState(false);
    const [userStarted, setUserStarted] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const frame = useRef<HTMLIFrameElement>(null);
    const visible = useRef(false);
    const video = videos[active];

    useEffect(() => {
        const light = prefersLight();
        const el = box.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                visible.current = entry.isIntersecting;
                if (entry.isIntersecting) {
                    if (!light) setLoad(true);
                    ytCommand(frame.current, 'playVideo');
                } else {
                    ytCommand(frame.current, 'pauseVideo');
                }
            },
            { threshold: 0.35 },
        );
        observer.observe(el);
        const onVisibility = () => ytCommand(frame.current, document.hidden || !visible.current ? 'pauseVideo' : 'playVideo');
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            observer.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, []);

    const choose = (index: number) => {
        setActive(index);
        setUserStarted(true);
        setLoad(true);
    };

    if (!video) return null;
    const params = new URLSearchParams({ autoplay: '1', mute: userStarted ? '0' : '1', playsinline: '1', rel: '0', modestbranding: '1', enablejsapi: '1' });

    return (
        <div className="flex flex-col gap-4">
            <div>
                <div ref={box} className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
                    {load ? (
                        <iframe
                            ref={frame}
                            key={`${video.youtubeId}-${userStarted}`}
                            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?${params.toString()}`}
                            title={video.title}
                            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                            allowFullScreen
                            className="absolute inset-0 size-full"
                        />
                    ) : (
                        <button type="button" onClick={() => choose(active)} className="group absolute inset-0">
                            <img src={video.thumbnail} alt="" decoding="async" className="size-full object-cover" />
                            <span className="absolute inset-0 flex items-center justify-center bg-ink/20">
                                <span className="flex size-16 items-center justify-center rounded-full bg-primary text-white transition-transform group-hover:scale-110">
                                    <Play className="ml-1 size-7 fill-current" aria-hidden />
                                </span>
                            </span>
                            <span className="sr-only">Putar {video.title}</span>
                        </button>
                    )}
                </div>
                <h3 className="mt-3 line-clamp-2 font-display text-lg leading-snug sm:text-xl font-semibold text-fg">{video.title}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    {video.date && <span>{formatDate(video.date)}</span>}
                    {load && !userStarted && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5">
                            <VolumeX className="size-3" aria-hidden /> Diputar tanpa suara
                        </span>
                    )}
                </p>
            </div>

            {videos.length > 1 && (
                <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0" aria-label="Video lainnya">
                    {videos.map((item, index) => (
                        <li key={item.id} className="w-[15.5rem] shrink-0 snap-start">
                            <button
                                type="button"
                                onClick={() => choose(index)}
                                aria-current={index === active}
                                className={cn('group flex h-full w-full gap-3 rounded-xl p-2 text-left ring-1 ring-line transition-colors ring-inset', index === active ? 'bg-primary-soft ring-primary/30' : 'bg-surface hover:bg-surface-muted')}
                            >
                                <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                                    <img src={item.thumbnail} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                                    <span className="absolute inset-0 flex items-center justify-center">
                                        <span className={cn('flex size-7 items-center justify-center rounded-full', index === active ? 'bg-gold text-ink' : 'bg-primary/90 text-white')}>
                                            <Play className="ml-0.5 size-3.5 fill-current" aria-hidden />
                                        </span>
                                    </span>
                                </span>
                                <span className="flex min-w-0 flex-col gap-1 py-0.5">
                                    <span className={cn('line-clamp-2 text-[13px] leading-snug font-semibold', index === active ? 'text-primary' : 'text-fg group-hover:text-primary')}>{item.title}</span>
                                    {index === active ? (
                                        <span className="text-[11px] font-semibold text-primary">Sedang diputar</span>
                                    ) : (
                                        item.date && <span className="text-[11px] text-muted">{formatDate(item.date)}</span>
                                    )}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
