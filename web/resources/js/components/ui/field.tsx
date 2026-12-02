import type { ReactNode } from 'react';
import { useId } from 'react';

import { cn } from '@/lib/cn';

interface FieldProps {
    label?: string;
    hint?: ReactNode;
    error?: string;
    required?: boolean;
    className?: string;
    /** Render prop: terima id input agar label & pesan error terhubung (aksesibilitas). */
    children: (props: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => ReactNode;
}

/** Pembungkus label + input + petunjuk + pesan error validasi. */
export function Field({ label, hint, error, required, className, children }: FieldProps) {
    const id = useId();
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            {label && (
                <label htmlFor={id} className="text-[13px] font-medium text-fg">
                    {label}
                    {required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
                </label>
            )}
            {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
            {error ? (
                <p id={`${id}-error`} className="text-xs font-medium text-danger" role="alert">
                    {error}
                </p>
            ) : hint ? (
                <p id={`${id}-hint`} className="text-xs text-muted">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

export const controlClasses = cn(
    'w-full rounded-control bg-surface text-sm text-fg ring-1 ring-line-strong ring-inset transition-shadow',
    'placeholder:text-subtle focus:ring-2 focus:ring-primary focus:outline-none',
    'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted',
    'aria-invalid:ring-2 aria-invalid:ring-danger',
    'max-sm:text-[16px]',
);
