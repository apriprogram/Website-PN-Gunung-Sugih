import { Link } from '@inertiajs/react';
import { ChevronRight, House } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import type { Breadcrumb } from './types';

interface Props {
    title: string;
    description?: ReactNode;
    breadcrumbs?: Breadcrumb[];
    children?: ReactNode;
    className?: string;
}

/**
 * Kepala halaman konten: pita abu muda dengan garis bawah tipis dan ruang atas untuk navbar tetap (solid putih).
 * Berisi breadcrumb, judul (Poppins), dan deskripsi singkat.
 */
export function PageHero({ title, description, breadcrumbs = [], children, className }: Props) {
    return (
        <section className={cn('border-b border-line bg-surface-muted text-fg', className)}>
            <div className="container-page pt-12 pb-12 sm:pt-16 sm:pb-16">
                <Breadcrumbs items={breadcrumbs} />
                <h1 className="mt-6 max-w-4xl font-display text-[19px] leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
                    {title}
                </h1>
                {description && <p className="mt-2.5 max-w-2xl text-[12.5px] leading-relaxed text-muted sm:text-base">{description}</p>}
                {children}
            </div>
        </section>
    );
}

export function Breadcrumbs({ items }: { items: Breadcrumb[] }) {
    return (
        <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-muted">
                <li>
                    <Link href="/" className="inline-flex items-center gap-1.5 hover:text-primary">
                        <House className="size-3.5" aria-hidden />
                        Beranda
                    </Link>
                </li>
                {items.map((item, index) => {
                    const last = index === items.length - 1;
                    return (
                        <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
                            <ChevronRight className="size-3.5 shrink-0 text-subtle" aria-hidden />
                            {item.url && !last ? (
                                <Link href={item.url} className="truncate hover:text-primary">
                                    {item.label}
                                </Link>
                            ) : (
                                <span className={cn('truncate', last && 'max-w-[16rem] text-fg sm:max-w-md')} aria-current={last ? 'page' : undefined}>
                                    {item.label}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
