import { cn } from '@/lib/cn';

interface Item<V extends string | number> {
    value: V;
    label: string;
    count?: number;
}

interface Props<V extends string | number> {
    items: Item<V>[];
    value: V;
    onChange: (value: V) => void;
    label: string;
    className?: string;
}

/** Tab/segmen filter. Di HP item 32px & dapat digulir horizontal. */
export function Segmented<V extends string | number>({ items, value, onChange, label, className }: Props<V>) {
    return (
        <div role="tablist" aria-label={label} className={cn('no-scrollbar inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface p-1 ring-1 ring-line ring-inset', className)}>
            {items.map((item) => {
                const active = item.value === value;
                return (
                    <button
                        key={String(item.value)}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(item.value)}
                        className={cn(
                            'relative inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors max-sm:h-8 max-sm:px-3 max-sm:text-xs',
                            "after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']",
                            active ? 'bg-ink text-white' : 'text-muted hover:text-fg',
                        )}
                    >
                        {item.label}
                        {item.count !== undefined && (
                            <span className={cn('rounded-full px-1.5 py-px text-[11px] tabular-nums', active ? 'bg-white/15 text-white' : 'bg-surface-muted text-muted')}>
                                {item.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
