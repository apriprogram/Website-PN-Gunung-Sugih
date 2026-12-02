import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { useRef } from 'react';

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
