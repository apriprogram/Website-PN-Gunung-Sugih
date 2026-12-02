import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export interface DetailItem {
    label: string;
    value: ReactNode;
    /** Lebar penuh (untuk konten panjang). */
    full?: boolean;
}

/** Daftar label–nilai untuk modal "Lihat data". */
export function DetailList({ items, className }: { items: DetailItem[]; className?: string }) {
    return (
        <dl className={cn('grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2', className)}>
            {items.map((item) => (
                <div key={item.label} className={cn('min-w-0', item.full && 'sm:col-span-2')}>
                    <dt className="text-[11px] font-semibold tracking-wide text-subtle uppercase">{item.label}</dt>
                    <dd className="mt-1 text-sm break-words text-fg">{item.value ?? <span className="text-subtle">-</span>}</dd>
                </div>
            ))}
        </dl>
    );
}
