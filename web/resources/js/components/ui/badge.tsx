import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'gold';

const tones: Record<BadgeTone, string> = {
    neutral: 'bg-surface-muted text-muted ring-line',
    primary: 'bg-primary-soft text-primary ring-primary/15',
    success: 'bg-success-soft text-success ring-success/15',
    warning: 'bg-warning-soft text-warning ring-warning/15',
    danger: 'bg-danger-soft text-danger ring-danger/15',
    info: 'bg-info-soft text-info ring-info/15',
    gold: 'bg-gold-soft text-gold-foreground ring-gold-strong/25',
};

interface Props {
    tone?: BadgeTone;
    dot?: boolean;
    className?: string;
    children: ReactNode;
}

export function Badge({ tone = 'neutral', dot, className, children }: Props) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ring-1 ring-inset',
                tones[tone],
                className,
            )}
        >
            {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
            {children}
        </span>
    );
}

/** Badge status terbit (0 = draf, 1 = terbit). */
export function PublishBadge({ status }: { status: number | boolean }) {
    return Number(status) === 1 ? (
        <Badge tone="success" dot>
            Terbit
        </Badge>
    ) : (
        <Badge tone="neutral" dot>
            Draf
        </Badge>
    );
}
