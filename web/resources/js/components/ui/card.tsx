import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface CardProps {
    className?: string;
    children: ReactNode;
    as?: 'div' | 'section' | 'article';
}

/** Panel datar: latar putih, ring tipis, radius 20px, tanpa shadow. */
export function Card({ className, children, as: Tag = 'div' }: CardProps) {
    return <Tag className={cn('card', className)}>{children}</Tag>;
}

interface CardHeaderProps {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    className?: string;
}

export function CardHeader({ title, description, actions, className }: CardHeaderProps) {
    return (
        <div className={cn('flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6', className)}>
            <div className="min-w-0">
                <h2 className="text-[15px] font-semibold tracking-tight text-fg">{title}</h2>
                {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
    );
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
    return <div className={cn('p-5 sm:p-6', className)}>{children}</div>;
}
