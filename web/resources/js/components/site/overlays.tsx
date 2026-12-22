import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect } from 'react';

import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';

import { isExternalUrl } from './smart-link';
import type { GalleryPhoto, VideoItem } from './types';

/** Lapisan melayang website: di atas navbar lama (z-index 1200). Satu-satunya tempat shadow-float. */
function Overlay({
    open,
    onClose,
    label,
    children,
    className,
    backdropClassName = 'bg-ink/85',
}: {
    open: boolean;
    onClose: () => void;
    label: string;
    children: ReactNode;
    className?: string;
    backdropClassName?: string;
}) {
    return (
        <Dialog open={open} onClose={onClose} className="relative z-[1300]">
            <DialogBackdrop transition className={cn('fixed inset-0 transition-opacity duration-200 data-closed:opacity-0', backdropClassName)} />
            <div className="fixed inset-0 flex items-center justify-center p-3 sm:p-8">
                <DialogPanel transition aria-label={label} className={cn('relative w-full transition duration-200 data-closed:scale-95 data-closed:opacity-0', className)}>
                    {children}
                </DialogPanel>
            </div>
        </Dialog>
    );
}

function CloseButton({ onClick }: { onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label="Tutup"
            className="absolute -top-1 right-0 z-10 flex size-11 -translate-y-full items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
            <X className="size-5" />
        </button>
    );
}

interface LightboxProps {
    photos: GalleryPhoto[];
    index: number | null;
    onIndexChange: (index: number | null) => void;
    title?: string;
}

/** Penampil foto layar penuh dengan navigasi panah (tombol & keyboard). */
export function Lightbox({ photos, index, onIndexChange, title }: LightboxProps) {
    const open = index !== null && photos[index] !== undefined;
    const photo = open ? photos[index] : null;
    const total = photos.length;

    useEffect(() => {
        if (!open || total < 2) return;
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'ArrowRight') onIndexChange(((index ?? 0) + 1) % total);
            if (event.key === 'ArrowLeft') onIndexChange(((index ?? 0) - 1 + total) % total);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [open, index, total, onIndexChange]);

    return (
        <Overlay open={open} onClose={() => onIndexChange(null)} label={title ?? 'Penampil foto'} className="w-auto max-w-5xl">
            {photo && (
                // Lebar modal mengikuti gambar (tanpa kotak hitam di samping foto portrait).
                <figure className="relative mx-auto mt-12 w-fit max-w-full">
                    <CloseButton onClick={() => onIndexChange(null)} />
                    {photo.image ? (
                        <img
                            key={`${index}-${photo.image}`}
                            src={photo.image}
                            alt={photo.title ?? title ?? 'Foto galeri'}
                            className="lightbox-photo block max-h-[72svh] w-auto max-w-full rounded-panel object-contain"
                        />
                    ) : (
                        <div className="flex aspect-video w-[min(64rem,90vw)] items-center justify-center rounded-panel bg-ink text-sm text-white/60">Foto tidak tersedia</div>
                    )}
                    {total > 1 && (
                        <>
                            <NavButton side="left" onClick={() => onIndexChange(((index ?? 0) - 1 + total) % total)} />
                            <NavButton side="right" onClick={() => onIndexChange(((index ?? 0) + 1) % total)} />
                        </>
                    )}
                    <figcaption className="mt-3 flex w-0 min-w-full flex-wrap items-start justify-between gap-3 text-white">
                        <div className="min-w-0">
                            <DialogTitle className="text-sm font-semibold">{photo.title ?? title ?? 'Foto'}</DialogTitle>
                            {photo.description && <p className="mt-0.5 line-clamp-2 text-[13px] text-white/65">{photo.description}</p>}
                            {photo.date && <p className="mt-0.5 text-xs text-white/50">{formatDate(photo.date)}</p>}
                        </div>
                        <div className="flex shrink-0 items-center gap-3 text-xs text-white/60">
                            {photo.link && (
                                <a href={photo.link} target={isExternalUrl(photo.link) ? '_blank' : undefined} rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-gold hover:underline">
                                    Buka tautan <ExternalLink className="size-3.5" />
                                </a>
                            )}
                            {total > 1 && (
                                <span className="tabular-nums">
                                    {(index ?? 0) + 1} / {total}
                                </span>
                            )}
                        </div>
                    </figcaption>
                </figure>
            )}
        </Overlay>
    );
}

function NavButton({ side, onClick }: { side: 'left' | 'right'; onClick: () => void }) {
    const Icon = side === 'left' ? ChevronLeft : ChevronRight;
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={side === 'left' ? 'Foto sebelumnya' : 'Foto berikutnya'}
            className={cn(
                // Posisi tetap di tepi layar (tidak ikut lebar gambar, jadi tidak berpindah saat foto berganti).
                'fixed top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/60 text-white backdrop-blur transition-colors hover:bg-primary',
                side === 'left' ? 'left-2 sm:left-6' : 'right-2 sm:right-6',
            )}
        >
            <Icon className="size-5" />
        </button>
    );
}

/** Pemutar video YouTube (mode privasi youtube-nocookie). */
export function VideoModal({ video, onClose }: { video: VideoItem | null; onClose: () => void }) {
    return (
        <Overlay open={video !== null} onClose={onClose} label={video?.title ?? 'Pemutar video'} className="max-w-4xl">
            {video && (
                <div className="relative mt-12">
                    <CloseButton onClick={onClose} />
                    <div className="aspect-video overflow-hidden rounded-panel bg-black">
                        <iframe
                            className="size-full"
                            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1&rel=0&modestbranding=1`}
                            title={video.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                    <div className="mt-3 flex flex-wrap items-start justify-between gap-3 text-white">
                        <DialogTitle className="min-w-0 text-sm font-semibold">{video.title}</DialogTitle>
                        <a href={video.watchUrl} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold hover:underline">
                            Tonton di YouTube <ExternalLink className="size-3.5" />
                        </a>
                    </div>
                </div>
            )}
        </Overlay>
    );
}

/**
 * Popup pengumuman beranda (album posisi "popup"): hanya foto, latar hitam transparan tanpa blur,
 * tombol X bulat di pojok kanan atas gambar. Judul tetap ada untuk pembaca layar (sr-only).
 */
export function PopupNotice({ open, onClose, photo, title }: { open: boolean; onClose: () => void; photo: GalleryPhoto | null; title: string }) {
    return (
        <Overlay open={open && photo !== null} onClose={onClose} label={title} className="w-auto max-w-xl" backdropClassName="bg-black/70">
            {photo && (
                <div className="relative">
                    <DialogTitle className="sr-only">{photo.title ?? title}</DialogTitle>
                    {photo.image && <PopupImage photo={photo} title={title} />}
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="absolute -top-3 -right-3 z-10 flex size-9 items-center justify-center rounded-full bg-white text-ink ring-1 ring-black/10 transition-colors hover:bg-primary hover:text-white"
                    >
                        <X className="size-5" />
                    </button>
                </div>
            )}
        </Overlay>
    );
}

function PopupImage({ photo, title }: { photo: GalleryPhoto; title: string }) {
    const image = <img src={photo.image ?? ''} alt={photo.title ?? title} className="block max-h-[85svh] w-auto max-w-full rounded-panel object-contain" />;
    if (!photo.link) return image;
    return (
        <a href={photo.link} target={isExternalUrl(photo.link) ? '_blank' : undefined} rel="noopener noreferrer">
            {image}
        </a>
    );
}
