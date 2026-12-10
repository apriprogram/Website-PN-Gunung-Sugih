import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface Props {
    title: string;
    description?: ReactNode;
    action?: ReactNode;
    id?: string;
    className?: string;
}

/** Judul section beranda/halaman: judul Poppins + aksi teks di kanan, dengan jarak lega ke isi (tanpa eyebrow). */
export function SectionHeading({ title, description, action, id, className }: Props) {
    return (
        <div className={cn('mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-8', className)}>
            <div className="min-w-0">
                <h2 id={id} className="font-display text-[15.5px] leading-tight font-semibold tracking-tight text-fg sm:text-[28px]">
                    {title}
                </h2>
                {description && <p className="mt-1.5 max-w-2xl text-[12.5px] leading-relaxed text-muted sm:mt-2 sm:text-sm">{description}</p>}
            </div>
            {action}
        </div>
    );
}

/** Tautan teks "Lihat semua" untuk aksi section (tanpa bingkai agar judul section tetap ringan). */
export function SeeAllLink({ href, children = 'Lihat semua' }: { href: string; children?: ReactNode }) {
    return (
        <Link href={href} className="group inline-flex min-h-10 items-center gap-1.5 text-[12px] font-semibold sm:text-[13px] text-primary transition-colors hover:text-primary-hover">
            {children}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
    );
}
