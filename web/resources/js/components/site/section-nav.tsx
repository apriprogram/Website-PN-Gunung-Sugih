import { ArrowUpRight, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/cn';

import { SmartLink } from './smart-link';
import type { SectionNav as SectionNavData } from './types';

/** Navigasi samping: saudara menu dari halaman yang sedang dibuka (dari menu navigasi website). */
export function SectionNav({ section }: { section: SectionNavData | null }) {
    if (!section || section.items.length === 0) return null;

    return (
        <nav aria-label={section.label} className="card p-3">
            <p className="px-3 pt-2 pb-2 text-[11px] font-semibold tracking-[0.14em] text-subtle uppercase">{section.label}</p>
            <ul className="flex flex-col gap-0.5">
                {section.items.map((item) => (
                    <li key={`${item.label}-${item.url}`}>
                        <SmartLink
                            href={item.url}
                            newTab={item.newTab}
                            aria-current={item.active ? 'page' : undefined}
                            className={cn(
                                'flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors',
                                item.active ? 'bg-primary-soft text-primary' : 'text-fg hover:bg-surface-muted hover:text-primary',
                            )}
                        >
                            <span>{item.label}</span>
                            {item.newTab ? <ArrowUpRight className="size-3.5 shrink-0 opacity-60" aria-hidden /> : <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden />}
                        </SmartLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
