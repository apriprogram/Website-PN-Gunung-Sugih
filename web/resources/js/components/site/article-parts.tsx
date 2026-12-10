import { Link } from '@inertiajs/react';
import { Check, Download, FileText, Link2 } from 'lucide-react';
import { useState } from 'react';

import { buttonClasses } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';

import { CoverImage } from './cover-image';
import { Lightbox } from './overlays';
import type { GalleryPhoto, PostCard } from './types';

/** Tombol bagikan: tautan ke WhatsApp/Facebook/X dan salin tautan. */
export function ShareButtons({ title, className }: { title: string; className?: string }) {
    const [copied, setCopied] = useState(false);
    const url = typeof window === 'undefined' ? '' : window.location.href.split('#')[0];
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);

    const targets = [
        { label: 'WhatsApp', icon: 'fa-brands fa-whatsapp', href: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}` },
        { label: 'Facebook', icon: 'fa-brands fa-facebook-f', href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
        { label: 'X', icon: 'fa-brands fa-x-twitter', href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}` },
    ];

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <div className={cn('flex flex-wrap items-center gap-2', className)}>
            <span className="mr-1 text-[13px] font-medium text-muted">Bagikan:</span>
            {targets.map((target) => (
                <a
                    key={target.label}
                    href={target.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Bagikan ke ${target.label}`}
                    className="flex size-10 items-center justify-center rounded-full bg-surface-muted text-fg transition-colors hover:bg-primary hover:text-white"
                >
                    <i className={target.icon} aria-hidden="true" />
                </a>
            ))}
            <button
                type="button"
                onClick={copy}
                aria-label="Salin tautan"
                className="flex h-10 items-center gap-1.5 rounded-full bg-surface-muted px-3.5 text-[13px] font-medium text-fg transition-colors hover:bg-primary hover:text-white [&:hover_svg]:text-white"
            >
                {copied ? <Check className="size-4 text-success" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
                {copied ? 'Tersalin' : 'Salin tautan'}
            </button>
        </div>
    );
}

/** Grid foto dengan penampil layar penuh (galeri berita, isi album). */
export function PhotoGrid({ photos, title, className }: { photos: GalleryPhoto[]; title: string; className?: string }) {
    const [viewer, setViewer] = useState<number | null>(null);

    return (
        <>
            <ul className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4', className)}>
                {photos.map((photo, index) => (
                    <li key={photo.id}>
                        <button type="button" onClick={() => setViewer(index)} className="group block w-full text-left" aria-label={`Perbesar ${photo.title ?? `foto ${index + 1}`}`}>
                            <span className="block overflow-hidden rounded-2xl ring-1 ring-line ring-inset">
                                <CoverImage src={photo.image} alt={photo.title ?? ''} className="aspect-square w-full transition-transform duration-500 group-hover:scale-[1.04]" />
                            </span>
                            {photo.title && <span className="mt-1.5 line-clamp-2 block text-xs font-medium text-muted group-hover:text-primary">{photo.title}</span>}
                        </button>
                    </li>
                ))}
            </ul>
            <Lightbox photos={photos} index={viewer} onIndexChange={setViewer} title={title} />
        </>
    );
}

/** Kartu lampiran dokumen (unduh + buka di tab baru). */
export function AttachmentCard({ name, url, extension, date }: { name: string; url: string; extension: string; date?: string | null }) {
    return (
        <div className="flex items-center gap-3 rounded-2xl bg-surface-muted p-3 sm:gap-4 sm:p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <FileText className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-fg" title={name}>
                    {name}
                </p>
                <p className="text-xs text-muted">
                    {extension ? extension.toUpperCase() : 'Berkas'}
                    {date ? ` · ${formatDate(date)}` : ''}
                </p>
            </div>
            <a href={url} target="_blank" rel="noopener noreferrer" download className={buttonClasses({ variant: 'dark', size: 'sm' })}>
                <Download className="size-4" aria-hidden />
                <span className="max-sm:sr-only">Unduh</span>
            </a>
        </div>
    );
}

/** Daftar ringkas berita/pengumuman terkait di sidebar. */
export function RelatedList({ title, posts, withImage = false }: { title: string; posts: PostCard[]; withImage?: boolean }) {
    if (posts.length === 0) return null;

    return (
        <section className="card p-5" aria-label={title}>
            <h2 className="mb-4 inline-flex rounded-full bg-primary px-4 py-1.5 font-display text-[14px] font-semibold text-white">{title}</h2>
            <ul className="-mx-2 flex flex-col">
                {posts.map((post) => (
                    <li key={post.id}>
                        <Link href={post.url} className="group flex gap-3 rounded-xl p-2 transition-colors hover:bg-surface-muted">
                            {withImage && (
                                <span className="block size-16 shrink-0 overflow-hidden rounded-xl">
                                    <CoverImage src={post.image} alt="" className="size-full" />
                                </span>
                            )}
                            <span className="min-w-0">
                                <span className="line-clamp-3 text-[13px] leading-snug font-semibold text-fg group-hover:text-primary">{post.title}</span>
                                <span className="mt-1 block text-xs text-muted">{formatDate(post.date)}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
