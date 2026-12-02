import { usePage } from '@inertiajs/react';
import { useState } from 'react';

import { cn } from '@/lib/cn';
import type { SharedProps } from '@/types';

interface Props {
    src: string | null | undefined;
    alt: string;
    className?: string;
    loading?: 'lazy' | 'eager';
}

/** Gambar sampul dengan pengganti bertanda logo bila file kosong atau gagal dimuat. */
export function CoverImage({ src, alt, className, loading = 'lazy' }: Props) {
    const { app } = usePage<SharedProps>().props;
    const [failedSrc, setFailedSrc] = useState<string | null>(null);

    if (!src || failedSrc === src) {
        return (
            <div role={alt ? 'img' : undefined} aria-label={alt || undefined} className={cn('flex items-center justify-center bg-surface-muted', className)}>
                <img src={app.logoSmall} alt="" className="h-1/3 max-h-16 min-h-8 w-auto opacity-25 grayscale" />
            </div>
        );
    }

    return <img src={src} alt={alt} loading={loading} decoding="async" onError={() => setFailedSrc(src)} className={cn('object-cover', className)} />;
}
