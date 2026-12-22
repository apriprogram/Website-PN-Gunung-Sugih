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
 * Video utama besar (pratinjau tanpa suara) + deretan kartu video seperti sebelumnya. Agar ringan:
 * - pemutar YouTube baru dimuat saat bagian ini terlihat (sebelumnya hanya thumbnail);
 * - SATU pemutar berisi playlist; setiap 5 detik diminta pindah ke video berikutnya (bukan memuat iframe baru);
 * - dijeda saat keluar layar/tab disembunyikan; tanpa autoplay bila pengguna memilih kurangi gerak/hemat data.
 * Klik video utama atau kartu membuka modal berisi video lengkap dengan suara.
 */
const ROTATE_MS = 5000;

export function FeaturedVideos({ videos, onPlay }: { videos: VideoItem[]; onPlay: (video: VideoItem) => void }) {
    const [active, setActive] = useState(0);
    const [load, setLoad] = useState(false);
    const [inView, setInView] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const frame = useRef<HTMLIFrameElement>(null);
    const video = videos[active];

    useEffect(() => {
        const light = prefersLight();
        const el = box.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                setInView(entry.isIntersecting);
                if (entry.isIntersecting && !light) setLoad(true);
                ytCommand(frame.current, entry.isIntersecting ? 'playVideo' : 'pauseVideo');
            },
            { threshold: 0.35 },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    // Ganti video tiap 5 detik selama terlihat & tab aktif.
    useEffect(() => {
        if (!inView || videos.length < 2) return;
        const timer = window.setInterval(() => {
            if (document.hidden) return;
            setActive((current) => {
                const next = (current + 1) % videos.length;
                frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'playVideoAt', args: [next] }), '*');
                return next;
            });
        }, ROTATE_MS);
        const onVisibility = () => ytCommand(frame.current, document.hidden ? 'pauseVideo' : 'playVideo');
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, [inView, videos.length]);

    if (!video) return null;
    const ids = videos.map((v) => v.youtubeId);
    const params = new URLSearchParams({ autoplay: '1', mute: '1', controls: '0', playsinline: '1', rel: '0', modestbranding: '1', enablejsapi: '1', loop: '1', playlist: ids.join(',') });

    return (
        <div className="flex flex-col gap-5">
            <div>
                <div ref={box} className="group relative aspect-video overflow-hidden rounded-2xl bg-ink">
                    {load ? (
                        <iframe
                            ref={frame}
                            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(ids[0])}?${params.toString()}`}
                            title="Pratinjau video pengadilan"
                            allow="autoplay; encrypted-media"
                            tabIndex={-1}
                            className="pointer-events-none absolute inset-0 size-full"
                        />
                    ) : (
                        <img src={video.thumbnail} alt="" decoding="async" className="absolute inset-0 size-full object-cover" />
                    )}
                    {/* Lapisan klik: membuka modal video lengkap. */}
                    <button type="button" onClick={() => onPlay(video)} className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-ink/70 via-transparent to-transparent">
                        <span className="flex size-16 items-center justify-center rounded-full bg-primary/90 text-white transition-transform group-hover:scale-110">
                            <Play className="ml-1 size-7 fill-current" aria-hidden />
                        </span>
                        <span className="sr-only">Tonton lengkap: {video.title}</span>
                    </button>
                    {videos.length > 1 && (
                        <div className="pointer-events-none absolute inset-x-4 bottom-3 flex gap-1.5">
                            {videos.map((v, i) => (
                                <span key={v.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                                    <span key={i === active ? `on-${active}` : 'off'} className={cn('block h-full rounded-full bg-white', i < active ? 'w-full' : i === active && inView ? 'video-progress' : 'w-0')} />
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                <h3 className="mt-3 line-clamp-2 font-display text-lg leading-snug font-semibold text-fg sm:text-xl">{video.title}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    {video.date && <span>{formatDate(video.date)}</span>}
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5">
                        <VolumeX className="size-3" aria-hidden /> Pratinjau tanpa suara, klik untuk menonton lengkap
                    </span>
                </p>
            </div>

            <VideoCarousel videos={videos} onPlay={onPlay} compact />
        </div>
    );
}
