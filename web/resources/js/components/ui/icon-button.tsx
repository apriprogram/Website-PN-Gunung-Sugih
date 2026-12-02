import { Link } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

type Size = 'xs' | 'sm' | 'md' | 'lg';
type Tone = 'default' | 'danger' | 'primary' | 'onDark';

const sizes: Record<Size, string> = {
    xs: 'size-7 [&_svg]:size-3.5',
    sm: 'size-8 [&_svg]:size-4',
    md: 'size-10 [&_svg]:size-[18px]',
    lg: 'size-12 [&_svg]:size-5',
};

const tones: Record<Tone, string> = {
    default: 'text-muted hover:bg-surface-muted hover:text-fg',
    danger: 'text-muted hover:bg-danger-soft hover:text-danger',
    primary: 'text-muted hover:bg-primary-soft hover:text-primary',
    onDark: 'text-white/70 hover:bg-white/10 hover:text-white',
};

interface Props extends Omit<ComponentProps<'button'>, 'children'> {
    /** Wajib: dipakai sebagai aria-label & tooltip. */
    label: string;
    icon: ReactNode;
    size?: Size;
    tone?: Tone;
    bordered?: boolean;
    href?: string;
}

/** Tombol ikon bulat. Area sentuh diperluas di HP lewat pseudo-element. */
export function IconButton({ label, icon, size = 'sm', tone = 'default', bordered, href, className, type, ...rest }: Props) {
    const classes = cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-40',
        "max-sm:before:absolute max-sm:before:-inset-1 max-sm:before:content-['']",
        bordered && 'bg-surface ring-1 ring-line ring-inset',
        sizes[size],
        tones[tone],
        className,
    );

    if (href) {
        return (
            <Link href={href} className={classes} aria-label={label} title={label}>
                {icon}
            </Link>
        );
    }

    return (
        <button type={type ?? 'button'} className={classes} aria-label={label} title={label} {...rest}>
            {icon}
        </button>
    );
}
