import { useState } from 'react';

import { cn } from '@/lib/cn';

interface Props {
    src: string | null | undefined;
    alt: string;
    className?: string;
    loading?: 'lazy' | 'eager';
}

/** Logo garis PN Gunung Sugih, dipakai saat gambar/data belum ada. */
const PLACEHOLDER_LOGO = '/assets/images/logo-placeholder-800.webp';

/** Gambar sampul dengan pengganti bertanda logo bila file kosong atau gagal dimuat. */
export function CoverImage({ src, alt, className, loading = 'lazy' }: Props) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);

    if (!src || failedSrc === src) {
        return (
            <div role={alt ? 'img' : undefined} aria-label={alt || undefined} className={cn('flex items-center justify-center bg-white', className)}>
                <img src={PLACEHOLDER_LOGO} alt="" className="h-2/5 max-h-32 w-auto object-contain opacity-30" />
            </div>
        );
    }

    return <img src={src} alt={alt} loading={loading} decoding="async" onError={() => setFailedSrc(src)} className={cn('object-cover', className)} />;
}
