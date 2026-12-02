import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import type { PaginationMeta } from '@/types';

interface Props {
    meta: PaginationMeta;
    className?: string;
}

/** Navigasi halaman dari paginator Laravel. Query filter ikut terbawa karena `withQueryString()`. */
export function Pagination({ meta, className }: Props) {
    if (meta.total === 0) return null;

    const links = meta.links;
    const prev = links[0];
    const next = links[links.length - 1];
    const pages = links.slice(1, -1);

    const base = 'inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-[13px] font-medium transition-colors';

    return (
        <nav aria-label="Navigasi halaman" className={cn('flex flex-col items-center justify-between gap-3 sm:flex-row', className)}>
            <p className="text-[13px] text-muted">
                Menampilkan <span className="font-semibold text-fg">{meta.from ?? 0}–{meta.to ?? 0}</span> dari{' '}
                <span className="font-semibold text-fg">{formatNumber(meta.total)}</span>
            </p>
            {meta.last_page > 1 && (
                <div className="flex items-center gap-1">
                    <PageLink url={prev?.url ?? null} label="Halaman sebelumnya" className={cn(base, 'ring-1 ring-line ring-inset')}>
                        <ChevronLeft className="size-4" />
                    </PageLink>
                    {pages.map((link, index) =>
                        link.url === null ? (
                            <span key={`gap-${index}`} className={cn(base, 'text-subtle')}>
                                …
                            </span>
                        ) : (
                            <Link
                                key={link.url}
                                href={link.url}
                                preserveScroll
                                preserveState
                                aria-current={link.active ? 'page' : undefined}
                                className={cn(base, link.active ? 'bg-ink text-white' : 'text-muted hover:bg-surface-muted hover:text-fg', 'max-sm:hidden', link.active && 'max-sm:inline-flex')}
                            >
                                {link.label}
                            </Link>
                        ),
                    )}
                    <PageLink url={next?.url ?? null} label="Halaman berikutnya" className={cn(base, 'ring-1 ring-line ring-inset')}>
                        <ChevronRight className="size-4" />
                    </PageLink>
                </div>
            )}
        </nav>
    );
}

function PageLink({ url, label, className, children }: { url: string | null; label: string; className: string; children: React.ReactNode }) {
    if (!url) {
        return (
            <span aria-disabled className={cn(className, 'opacity-40')} aria-label={label}>
                {children}
            </span>
        );
    }
    return (
        <Link href={url} preserveScroll preserveState aria-label={label} className={cn(className, 'text-fg hover:bg-surface-muted')}>
            {children}
        </Link>
    );
}
