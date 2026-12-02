import { useState } from 'react';

import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

/**
 * Warna inisial. Mode gelap: latar warna tegas + teks putih/gelap kontras, karena varian "-soft" + teks gelap
 * (mis. emas) hampir tak terbaca di tema gelap.
 */
const palette = [
    'bg-primary-soft text-primary dark:bg-primary dark:text-white',
    'bg-gold-soft text-gold-foreground dark:bg-gold dark:text-ink',
    'bg-success-soft text-success dark:bg-success dark:text-white',
    'bg-info-soft text-info dark:bg-info dark:text-white',
];

interface Props {
    name: string;
    src?: string | null;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
    rounded?: 'full' | 'xl';
}

const sizes = { sm: 'size-8 text-[11px]', md: 'size-10 text-xs', lg: 'size-14 text-sm', xl: 'size-24 text-xl' };

/** Foto profil dengan fallback inisial bila gambar kosong/gagal dimuat. */
export function Avatar({ name, src, size = 'md', className, rounded = 'full' }: Props) {
    const [failed, setFailed] = useState(false);
    const tone = palette[(name.charCodeAt(0) || 0) % palette.length];
    const shape = rounded === 'full' ? 'rounded-full' : 'rounded-xl';

    if (src && !failed) {
        return <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} className={cn('shrink-0 object-cover', shape, sizes[size], className)} />;
    }

    return (
        <span aria-hidden className={cn('inline-flex shrink-0 items-center justify-center font-semibold', shape, sizes[size], tone, className)}>
            {initials(name) || '?'}
        </span>
    );
}
