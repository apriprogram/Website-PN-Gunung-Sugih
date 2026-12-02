import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { useEffect } from 'react';

import { IconButton } from '@/components/ui/icon-button';

import { MediaImage } from './media-image';

export interface LightboxImage {
    id: number | string;
    url: string | null;
    title?: string | null;
    description?: string | null;
}

interface Props {
    images: LightboxImage[];
    /** Indeks foto yang dibuka; null = tertutup. */
    index: number | null;
    onIndexChange: (index: number | null) => void;
}

/** Pratinjau foto besar dengan navigasi panah (tombol & keyboard kiri/kanan). */
export function Lightbox({ images, index, onIndexChange }: Props) {
    const open = index !== null && images[index] !== undefined;
    const current = open ? images[index] : null;
    const total = images.length;

    const go = (step: number) => {
        if (index === null || total === 0) return;
        onIndexChange((index + step + total) % total);
    };

    useEffect(() => {
        if (!open) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'ArrowRight') go(1);
            if (event.key === 'ArrowLeft') go(-1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });

    return (
        <Dialog open={open} onClose={() => onIndexChange(null)} className="relative z-50">
            <DialogBackdrop transition className="fixed inset-0 bg-ink/95 transition-opacity duration-200 data-closed:opacity-0" />
            <div className="fixed inset-0 flex flex-col p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-6">
                <DialogPanel transition className="flex min-h-0 flex-1 flex-col transition duration-200 data-closed:scale-95 data-closed:opacity-0">
                    <div className="flex items-center justify-between gap-3 text-white">
                        <DialogTitle className="min-w-0 truncate text-sm font-medium">
                            {current?.title || 'Pratinjau foto'}
                            {total > 1 && index !== null && <span className="ml-2 text-white/60 tabular-nums">{`${index + 1} / ${total}`}</span>}
                        </DialogTitle>
                        <div className="flex shrink-0 items-center gap-1">
                            {current?.url && (
                                <a
                                    href={current.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Buka file asli di tab baru"
                                    title="Buka file asli"
                                    className="inline-flex size-10 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                                >
                                    <ExternalLink className="size-[18px]" />
                                </a>
                            )}
                            <IconButton label="Tutup pratinjau" icon={<X />} size="md" tone="onDark" onClick={() => onIndexChange(null)} />
                        </div>
                    </div>

                    <div className="relative mt-3 flex min-h-0 flex-1 items-center justify-center">
                        {current && (
                            <MediaImage
                                key={current.id}
                                src={current.url}
                                alt={current.title || 'Foto galeri'}
                                fit="contain"
                                fallbackLabel="File foto tidak ditemukan di server media"
                                className="size-full bg-transparent text-white/60"
                            />
                        )}
                        {total > 1 && (
                            <>
                                {/* IconButton sudah `relative`, jadi posisi absolut diberikan lewat pembungkus. */}
                                <div className="absolute inset-y-0 left-0 flex items-center">
                                    <IconButton label="Foto sebelumnya" icon={<ChevronLeft />} size="lg" tone="onDark" className="bg-ink/40" onClick={() => go(-1)} />
                                </div>
                                <div className="absolute inset-y-0 right-0 flex items-center">
                                    <IconButton label="Foto berikutnya" icon={<ChevronRight />} size="lg" tone="onDark" className="bg-ink/40" onClick={() => go(1)} />
                                </div>
                            </>
                        )}
                    </div>

                    {current?.description && <p className="mx-auto mt-3 max-w-2xl text-center text-[13px] text-white/80">{current.description}</p>}
                </DialogPanel>
            </div>
        </Dialog>
    );
}
