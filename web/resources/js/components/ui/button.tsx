import { Link } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'gold';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variants: Record<ButtonVariant, string> = {
    primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
    dark: 'bg-ink text-white hover:bg-ink-soft',
    secondary: 'bg-surface text-fg ring-1 ring-line-strong ring-inset hover:bg-surface-muted',
    soft: 'bg-surface-muted text-fg hover:bg-line',
    ghost: 'text-muted hover:bg-surface-muted hover:text-fg',
    danger: 'bg-danger text-white hover:brightness-95',
    gold: 'bg-gold text-gold-foreground hover:bg-gold-strong',
};

// Ukuran desktop; di HP tombol md/lg otomatis 40px/13px dan sm 32px/12px.
const sizes: Record<ButtonSize, string> = {
    sm: 'h-9 gap-1.5 px-3.5 text-[13px] max-sm:h-8 max-sm:px-3 max-sm:text-xs',
    md: 'h-11 gap-2 px-5 text-sm max-sm:h-10 max-sm:px-4 max-sm:text-[13px]',
    lg: 'h-12 gap-2 px-6 text-[15px] max-sm:h-10 max-sm:px-4 max-sm:text-[13px]',
};

interface BaseProps {
    variant?: ButtonVariant;
    size?: ButtonSize;
    pill?: boolean;
    loading?: boolean;
    icon?: ReactNode;
    iconRight?: ReactNode;
    className?: string;
    children?: ReactNode;
}

type ButtonAsButton = BaseProps & Omit<ComponentProps<'button'>, keyof BaseProps> & { href?: undefined };
type ButtonAsLink = BaseProps & { href: string; external?: boolean; method?: 'get' | 'post' | 'put' | 'patch' | 'delete'; target?: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function buttonClasses({ variant = 'primary', size = 'md', pill = true, className }: BaseProps = {}): string {
    return cn(
        'relative inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition-colors select-none',
        'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
        "after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']",
        pill ? 'rounded-full' : 'rounded-control',
        variants[variant],
        sizes[size],
        className,
    );
}

export function Button(props: ButtonProps) {
    const { variant, size, pill, loading, icon, iconRight, className, children } = props;
    const classes = buttonClasses({ variant, size, pill, className });
    const content = (
        <>
            {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : icon}
            {children}
            {iconRight}
        </>
    );

    if (props.href !== undefined) {
        const { href, external, method, target } = props;
        if (external || target === '_blank') {
            return (
                <a href={href} className={classes} target={target ?? '_blank'} rel="noopener noreferrer">
                    {content}
                </a>
            );
        }
        return (
            <Link href={href} method={method} as={method && method !== 'get' ? 'button' : 'a'} className={classes}>
                {content}
            </Link>
        );
    }

    const { variant: _v, size: _s, pill: _p, loading: _l, icon: _i, iconRight: _ir, className: _c, children: _ch, type, disabled, ...rest } =
        props as ButtonAsButton;
    return (
        <button type={type ?? 'button'} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
            {content}
        </button>
    );
}
