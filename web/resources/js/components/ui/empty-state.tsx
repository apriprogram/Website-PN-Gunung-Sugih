import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface Props {
    title?: string;
    description?: ReactNode;
    icon?: ReactNode;
    action?: ReactNode;
    className?: string;
}

export function EmptyState({ title = 'Belum ada data', description, icon, action, className }: Props) {
    return (
        <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-14 text-center', className)}>
            <span className="flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-subtle [&_svg]:size-6">
                {icon ?? <Inbox />}
            </span>
            <div>
                <p className="text-sm font-semibold text-fg">{title}</p>
                {description && <p className="mt-1 max-w-sm text-[13px] text-muted">{description}</p>}
            </div>
            {action}
        </div>
    );
}
