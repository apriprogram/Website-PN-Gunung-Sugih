import { FileArchive, FileImage, FileSpreadsheet, FileText, ImageIcon, Presentation } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { cn } from '@/lib/cn';

interface ThumbnailProps {
    src: string | null | undefined;
    alt?: string;
    className?: string;
    /** Ikon pengganti bila gambar kosong/gagal dimuat (file lama bisa tidak ada di server media lokal). */
    fallback?: ReactNode;
}

/** Gambar kecil dengan ikon pengganti saat kosong atau gagal dimuat. */
export function Thumbnail({ src, alt = '', className, fallback }: ThumbnailProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const showImage = Boolean(src) && failedSrc !== src;

    return (
        <span className={cn('flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-muted text-subtle [&_svg]:size-5', className)}>
            {showImage ? (
                <img src={src ?? undefined} alt={alt} loading="lazy" className="size-full object-cover" onError={() => setFailedSrc(src ?? null)} />
            ) : (
                (fallback ?? <ImageIcon aria-hidden />)
            )}
        </span>
    );
}

/** Ikon jenis berkas berdasarkan ekstensi. */
export function FileTypeIcon({ extension, className }: { extension: string | null | undefined; className?: string }) {
    const ext = (extension ?? '').toLowerCase();
    const props = { className: cn('size-5', className), 'aria-hidden': true } as const;

    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return <FileImage {...props} />;
    if (['zip', 'rar'].includes(ext)) return <FileArchive {...props} />;
    if (['xls', 'xlsx'].includes(ext)) return <FileSpreadsheet {...props} />;
    if (['ppt', 'pptx'].includes(ext)) return <Presentation {...props} />;
    return <FileText {...props} />;
}
