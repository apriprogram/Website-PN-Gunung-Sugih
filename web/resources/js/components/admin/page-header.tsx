import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface Props {
    title: string;
    description?: ReactNode;
    /** Teks kecil di atas judul (mis. tanggal). */
    eyebrow?: ReactNode;
    actions?: ReactNode;
    className?: string;
}

/**
 * Header halaman admin. Judul 20px di HP, 30px di desktop.
 * Tombol aksi membungkus 2 per baris di HP; tombol utama sebaiknya diletakkan terakhir.
 */
export function PageHeader({ title, description, eyebrow, actions, className }: Props) {
    return (
        <div className={cn('mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between', className)}>
            <div className="min-w-0">
                {eyebrow && <p className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">{eyebrow}</p>}
                <h1 className="font-display text-[20px] leading-tight font-semibold tracking-tight text-fg sm:text-[30px]">{title}</h1>
                {description && <p className="mt-1.5 max-w-2xl text-[13px] text-muted sm:text-sm">{description}</p>}
            </div>
            {actions && <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center [&>*:last-child:nth-child(odd)]:col-span-2">{actions}</div>}
        </div>
    );
}
