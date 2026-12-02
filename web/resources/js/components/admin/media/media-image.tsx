import { ImageOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { cn } from '@/lib/cn';

interface Props {
    src: string | null | undefined;
    alt: string;
    /** Kelas untuk wadah (ukuran/rasio/radius). Gambar selalu memenuhi wadah. */
    className?: string;
    /** Ikon pengganti bila file kosong atau tidak ada di server media. */
    fallbackIcon?: ReactNode;
    fallbackLabel?: string;
    fit?: 'cover' | 'contain';
}

/**
 * Gambar dari server media dengan pengganti ikon. Sebagian nama file di database lama
 * memang tidak ada di salinan lokal, jadi kegagalan memuat bukan error aplikasi.
 */
export function MediaImage({ src, alt, className, fallbackIcon, fallbackLabel, fit = 'cover' }: Props) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const failed = !src || failedSrc === src;

    return (
        <div className={cn('relative overflow-hidden bg-surface-muted', className)}>
            {failed ? (
                <div className="flex size-full flex-col items-center justify-center gap-1.5 text-subtle [&_svg]:size-6">
                    {fallbackIcon ?? <ImageOff aria-hidden />}
                    {fallbackLabel && <span className="px-2 text-center text-[11px] font-medium">{fallbackLabel}</span>}
                </div>
            ) : (
                <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFailedSrc(src)}
                    className={cn('size-full', fit === 'cover' ? 'object-cover' : 'object-contain')}
                />
            )}
        </div>
    );
}
