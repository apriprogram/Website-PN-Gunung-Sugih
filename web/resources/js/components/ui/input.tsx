import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { Check, ChevronDown, Eye, EyeOff } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';

import { cn } from '@/lib/cn';

import { controlClasses } from './field';

interface InputProps extends ComponentProps<'input'> {
    leading?: ReactNode;
    trailing?: ReactNode;
}

export function Input({ className, leading, trailing, ...props }: InputProps) {
    if (!leading && !trailing) {
        return <input className={cn(controlClasses, 'h-11 px-3.5', className)} {...props} />;
    }

    return (
        <div className={cn('relative', className)}>
            {leading && <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-subtle [&_svg]:size-4">{leading}</span>}
            <input className={cn(controlClasses, 'h-11', leading ? 'pl-10' : 'pl-3.5', trailing ? 'pr-10' : 'pr-3.5')} {...props} />
            {trailing && <span className="absolute top-1/2 right-3 -translate-y-1/2 text-subtle [&_svg]:size-4">{trailing}</span>}
        </div>
    );
}

/** Input password dengan tombol ikon mata untuk menampilkan / menyembunyikan isi. */
export function PasswordInput({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
    const [visible, setVisible] = useState(false);

    return (
        <Input
            {...props}
            type={visible ? 'text' : 'password'}
            className={className}
            trailing={
                <button
                    type="button"
                    onClick={() => setVisible((value) => !value)}
                    aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
                    aria-pressed={visible}
                    className="-mr-1 flex size-8 items-center justify-center rounded-full text-subtle transition-colors hover:bg-surface-muted hover:text-fg"
                >
                    {visible ? <EyeOff /> : <Eye />}
                </button>
            }
        />
    );
}

export function Textarea({ className, rows = 4, ...props }: ComponentProps<'textarea'>) {
    return <textarea rows={rows} className={cn(controlClasses, 'min-h-24 px-3.5 py-2.5 leading-relaxed', className)} {...props} />;
}

export interface SelectOption {
    value: string | number;
    label: string;
}

interface SelectProps {
    options: SelectOption[];
    placeholder?: string;
    value?: string | number | null;
    /** Bentuk event dipertahankan seperti <select> bawaan agar pemanggil lama tetap jalan (`e.target.value`). */
    onChange?: (event: { target: { value: string } }) => void;
    id?: string;
    name?: string;
    disabled?: boolean;
    className?: string;
    'aria-label'?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
}

/**
 * Dropdown pilihan bergaya panel admin (Headless UI Listbox): tombol setinggi input, panel mengambang berbayang lembut,
 * opsi terpilih ditandai centang + warna brand. Bisa dipakai keyboard (panah, Enter, Esc, ketik huruf awal).
 */
export function Select({ className, options, placeholder, value, onChange, id, name, disabled, ...aria }: SelectProps) {
    const current = value === null || value === undefined ? '' : String(value);
    const items: SelectOption[] = placeholder !== undefined ? [{ value: '', label: placeholder }, ...options] : options;
    const selected = items.find((option) => String(option.value) === current) ?? null;

    return (
        <Listbox value={current} onChange={(next: string) => onChange?.({ target: { value: next } })} disabled={disabled} name={name}>
            <ListboxButton
                id={id}
                aria-label={aria['aria-label']}
                aria-invalid={aria['aria-invalid']}
                aria-describedby={aria['aria-describedby']}
                className={cn(
                    controlClasses,
                    'group flex h-11 cursor-pointer items-center justify-between gap-2 pr-3 pl-3.5 text-left data-open:ring-2 data-open:ring-primary',
                    className,
                )}
            >
                <span className={cn('truncate', (!selected || selected.value === '') && 'text-subtle')}>{selected?.label ?? placeholder ?? 'Pilih…'}</span>
                <ChevronDown aria-hidden className="size-4 shrink-0 text-subtle transition-transform duration-200 group-data-open:rotate-180 motion-reduce:transition-none" />
            </ListboxButton>
            <ListboxOptions
                anchor="bottom start"
                transition
                className="z-50 max-h-72 w-(--button-width) min-w-48 overflow-y-auto rounded-xl bg-surface p-1 shadow-float ring-1 ring-line [--anchor-gap:6px] [--anchor-padding:12px] focus:outline-none data-closed:scale-[.98] data-closed:opacity-0 transition duration-150 ease-out origin-top"
            >
                {items.map((option) => (
                    <ListboxOption
                        key={String(option.value)}
                        value={String(option.value)}
                        className="group flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm text-fg select-none data-focus:bg-surface-muted data-selected:font-semibold data-selected:text-primary"
                    >
                        <span className={cn('truncate', option.value === '' && 'text-muted')}>{option.label}</span>
                        <Check aria-hidden className="invisible size-4 shrink-0 group-data-selected:visible" />
                    </ListboxOption>
                ))}
            </ListboxOptions>
        </Listbox>
    );
}
