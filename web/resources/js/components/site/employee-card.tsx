import { useState } from 'react';

import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

import type { Employee } from './types';

/** Foto potret 3:4; bila foto kosong/gagal dimuat tampil inisial nama. */
export function Portrait({ name, src, className }: { name: string; src: string | null; className?: string }) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);

    return (
        <div className={cn('flex aspect-[3/4] items-center justify-center overflow-hidden bg-surface-muted', className)}>
            {src && failedSrc !== src ? (
                <img src={src} alt={name} loading="lazy" decoding="async" onError={() => setFailedSrc(src)} className="size-full object-cover object-top" />
            ) : (
                <span aria-hidden className="font-display text-3xl font-semibold text-subtle">
                    {initials(name) || '?'}
                </span>
            )}
        </div>
    );
}

/** Kartu pegawai: foto potret, nama, jabatan, golongan. */
export function EmployeeCard({ employee }: { employee: Employee }) {
    return (
        <article className="card flex h-full flex-col overflow-hidden">
            <Portrait name={employee.name} src={employee.photo} />
            <div className="flex flex-1 flex-col gap-1 p-4">
                <h3 className="font-display text-sm leading-snug font-semibold text-fg sm:text-[15px]">{employee.name}</h3>
                {employee.position && <p className="text-[13px] leading-snug text-muted">{employee.position}</p>}
                {employee.rank && <p className="mt-auto pt-1 text-xs text-subtle">{employee.rank}</p>}
            </div>
        </article>
    );
}
