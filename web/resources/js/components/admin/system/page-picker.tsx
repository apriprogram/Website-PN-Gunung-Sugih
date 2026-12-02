import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { Check, ChevronsUpDown, FileText } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { controlClasses } from '@/components/ui/field';
import { cn } from '@/lib/cn';

export interface PageOption {
    value: number;
    label: string;
    published: boolean;
}

interface Props {
    options: PageOption[];
    value: number | null;
    onChange: (value: number | null) => void;
    id?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
}

const MAX_RESULTS = 60;

/** Pilih halaman (tb_pages) dengan pencarian judul. */
export function PagePicker({ options, value, onChange, 'aria-invalid': invalid, ...inputProps }: Props) {
    const [query, setQuery] = useState('');
    const selected = useMemo(() => options.find((option) => option.value === value) ?? null, [options, value]);

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();
        const matches = term === '' ? options : options.filter((option) => option.label.toLowerCase().includes(term) || String(option.value) === term);
        return matches.slice(0, MAX_RESULTS);
    }, [options, query]);

    return (
        <Combobox value={selected} onChange={(option: PageOption | null) => onChange(option?.value ?? null)} onClose={() => setQuery('')} by="value" invalid={invalid === true}>
            <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-subtle">
                    <FileText className="size-4" aria-hidden />
                </span>
                <ComboboxInput
                    {...inputProps}
                    // Headless UI mengatur aria-invalid sendiri dari prop `invalid` pada Combobox.
                    className={cn(controlClasses, 'h-11 pr-10 pl-10 data-invalid:ring-2 data-invalid:ring-danger')}
                    placeholder="Ketik judul halaman…"
                    autoComplete="off"
                    displayValue={(option: PageOption | null) => option?.label ?? ''}
                    onChange={(event) => setQuery(event.target.value)}
                />
                <ComboboxButton className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-subtle hover:text-fg" aria-label="Tampilkan daftar halaman">
                    <ChevronsUpDown className="size-4" />
                </ComboboxButton>
            </div>

            <ComboboxOptions
                anchor="bottom start"
                transition
                className="z-50 max-h-72 w-(--input-width) overflow-y-auto rounded-xl bg-surface p-1 shadow-float ring-1 ring-line [--anchor-gap:6px] empty:invisible focus:outline-none data-closed:opacity-0"
            >
                {results.length === 0 ? (
                    <p className="px-3 py-2.5 text-[13px] text-muted">Halaman tidak ditemukan.</p>
                ) : (
                    results.map((option) => (
                        <ComboboxOption
                            key={option.value}
                            value={option}
                            className="group flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-fg data-focus:bg-surface-muted"
                        >
                            <Check className="invisible size-4 shrink-0 text-primary group-data-selected:visible" aria-hidden />
                            <span className="min-w-0 flex-1 truncate">{option.label}</span>
                            {!option.published && <Badge tone="neutral">Draf</Badge>}
                        </ComboboxOption>
                    ))
                )}
            </ComboboxOptions>
        </Combobox>
    );
}
