import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

type Tone = 'primary' | 'gold' | 'success' | 'info' | 'dark';

const iconTones: Record<Tone, string> = {
    primary: 'bg-primary-soft text-primary',
    gold: 'bg-gold-soft text-gold-foreground',
    success: 'bg-success-soft text-success',
    info: 'bg-info-soft text-info',
    dark: 'bg-ink text-gold',
};

interface Props {
    label: string;
    value: number;
    suffix?: ReactNode;
    caption?: ReactNode;
    icon: ReactNode;
    tone?: Tone;
    href?: string;
}

/** Kartu statistik: kotak ikon + angka besar tabular + keterangan. */
export function StatTile({ label, value, suffix, caption, icon, tone = 'primary', href }: Props) {
    return (
        <div className="card flex flex-col gap-4 p-5 sm:gap-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className={cn('flex size-10 items-center justify-center rounded-full [&_svg]:size-[18px]', iconTones[tone])}>{icon}</span>
                    {href && (
                        <Link
                            href={href}
                            aria-label={`Kelola ${label}`}
                            className="flex size-10 items-center justify-center rounded-full text-muted ring-1 ring-line ring-inset transition-colors hover:bg-surface-muted hover:text-fg"
                        >
                            <ArrowUpRight className="size-4" />
                        </Link>
                    )}
                </div>
                <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-muted">{label}</span>
            </div>
            <div>
                <p className="text-[22px] leading-none font-semibold tracking-tight text-fg tabular-nums sm:text-[32px]">
                    {formatNumber(value)}
                    {suffix && <span className="ml-1 text-sm font-medium text-subtle sm:text-base">{suffix}</span>}
                </p>
                {caption && <p className="mt-2 text-xs text-muted">{caption}</p>}
            </div>
        </div>
    );
}
