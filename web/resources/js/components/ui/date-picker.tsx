import { CloseButton, Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';

import { cn } from '@/lib/cn';

import { controlClasses } from './field';

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** Minggu dimulai Senin (kebiasaan kalender Indonesia). */
const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

interface Props {
    /** Nilai `YYYY-MM-DD` (sama dengan <input type="date">); kosong = belum dipilih. */
    value: string;
    /** Bentuk event dipertahankan seperti input bawaan (`e.target.value`) agar pemanggil lama tetap jalan. */
    onChange: (event: { target: { value: string } }) => void;
    min?: string;
    max?: string;
    placeholder?: string;
    /** Tampilkan tombol "Hapus" (kosongkan tanggal). */
    clearable?: boolean;
    disabled?: boolean;
    /** Tombol ringkas bulat (h-9) untuk baris filter / website publik. */
    compact?: boolean;
    id?: string;
    name?: string;
    className?: string;
    'aria-label'?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
}

function pad(value: number): string {
    return String(value).padStart(2, '0');
}

function toIso(year: number, month: number, day: number): string {
    return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function parse(value: string | undefined): { year: number; month: number; day: number } | null {
    const match = value ? ISO.exec(value) : null;
    return match ? { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) } : null;
}

function todayIso(): string {
    const now = new Date();
    return toIso(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Pemilih tanggal bergaya panel admin: tombol setinggi input + kalender mengambang (navigasi bulan, pilih bulan/tahun cepat,
 * hari ini bercincin, tanggal terpilih merah brand, tanggal di luar min/max nonaktif). Nilai tetap string `YYYY-MM-DD`.
 */
export function DatePicker({ value, onChange, min, max, placeholder = 'Pilih tanggal', clearable = true, disabled, compact = false, id, name, className, ...aria }: Props) {
    const selected = parse(value);
    const label = selected ? `${pad(selected.day)} ${MONTHS_SHORT[selected.month]} ${selected.year}` : null;

    return (
        <Popover className={cn('relative', className)}>
            <PopoverButton
                id={id}
                disabled={disabled}
                aria-label={aria['aria-label']}
                aria-invalid={aria['aria-invalid']}
                aria-describedby={aria['aria-describedby']}
                className={cn(
                    controlClasses,
                    'group flex items-center justify-between gap-2 text-left data-open:ring-2 data-open:ring-primary',
                    compact ? 'h-8 rounded-full pr-2.5 pl-3 !text-[12px] sm:h-9 sm:!text-[13px]' : 'h-11 pr-3 pl-3.5',
                )}
            >
                <span className={cn('truncate', !label && 'text-subtle')}>{label ?? placeholder}</span>
                <CalendarDays aria-hidden className="size-4 shrink-0 text-subtle transition-colors group-data-open:text-primary" />
            </PopoverButton>
            {name && <input type="hidden" name={name} value={value} />}
            <PopoverPanel
                anchor="bottom start"
                transition
                className="z-50 w-[296px] rounded-2xl bg-surface p-3 shadow-float ring-1 ring-line [--anchor-gap:6px] [--anchor-padding:12px] focus:outline-none transition duration-150 ease-out origin-top data-closed:scale-[.98] data-closed:opacity-0"
            >
                {({ close }) => (
                    <Calendar
                        value={value}
                        min={min}
                        max={max}
                        clearable={clearable}
                        onSelect={(next) => {
                            onChange({ target: { value: next } });
                            close();
                        }}
                    />
                )}
            </PopoverPanel>
        </Popover>
    );
}

function Calendar({ value, min, max, clearable, onSelect }: { value: string; min?: string; max?: string; clearable: boolean; onSelect: (value: string) => void }) {
    const selected = parse(value);
    const today = todayIso();
    const start = selected ?? parse(today)!;
    const [view, setView] = useState({ year: start.year, month: start.month });
    const [mode, setMode] = useState<'days' | 'months'>('days');

    const outOfRange = (iso: string) => (min !== undefined && min !== '' && iso < min) || (max !== undefined && max !== '' && iso > max);

    const cells = useMemo(() => {
        const first = new Date(view.year, view.month, 1);
        const offset = (first.getDay() + 6) % 7; // Senin = 0
        const days = new Date(view.year, view.month + 1, 0).getDate();
        return Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, index) => {
            const date = new Date(view.year, view.month, index - offset + 1);
            return { iso: toIso(date.getFullYear(), date.getMonth(), date.getDate()), day: date.getDate(), inMonth: date.getMonth() === view.month };
        });
    }, [view]);

    const shiftMonth = (delta: number) => setView(({ year, month }) => ({ year: year + Math.floor((month + delta) / 12), month: (((month + delta) % 12) + 12) % 12 }));
    const nav = 'flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-fg';

    return (
        <div className="font-display select-none">
            <div className="mb-2 flex items-center justify-between gap-2">
                <button type="button" onClick={() => (mode === 'days' ? shiftMonth(-1) : setView((v) => ({ ...v, year: v.year - 1 })))} aria-label={mode === 'days' ? 'Bulan sebelumnya' : 'Tahun sebelumnya'} className={nav}>
                    <ChevronLeft className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() => setMode((m) => (m === 'days' ? 'months' : 'days'))}
                    className="rounded-full px-3 py-1.5 text-sm font-semibold text-fg transition-colors hover:bg-surface-muted"
                    aria-label="Pilih bulan dan tahun"
                >
                    {mode === 'days' ? `${MONTHS[view.month]} ${view.year}` : view.year}
                </button>
                <button type="button" onClick={() => (mode === 'days' ? shiftMonth(1) : setView((v) => ({ ...v, year: v.year + 1 })))} aria-label={mode === 'days' ? 'Bulan berikutnya' : 'Tahun berikutnya'} className={nav}>
                    <ChevronRight className="size-4" />
                </button>
            </div>

            {mode === 'months' ? (
                <div className="grid grid-cols-3 gap-1.5 py-1">
                    {MONTHS_SHORT.map((month, index) => {
                        const active = index === view.month;
                        return (
                            <button
                                key={month}
                                type="button"
                                onClick={() => {
                                    setView((v) => ({ ...v, month: index }));
                                    setMode('days');
                                }}
                                className={cn('h-10 rounded-xl text-[13px] font-medium transition-colors', active ? 'bg-primary text-white' : 'text-fg hover:bg-surface-muted')}
                            >
                                {month}
                            </button>
                        );
                    })}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-7">
                        {WEEKDAYS.map((day, index) => (
                            <span key={day} className={cn('flex h-8 items-center justify-center text-[11px] font-semibold tracking-wide uppercase', index === 6 ? 'text-primary' : 'text-subtle')}>
                                {day}
                            </span>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-y-0.5" role="grid">
                        {cells.map((cell) => {
                            const isSelected = cell.iso === value;
                            const isToday = cell.iso === today;
                            const disabled = outOfRange(cell.iso);
                            return (
                                <button
                                    key={cell.iso}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => onSelect(cell.iso)}
                                    aria-pressed={isSelected}
                                    aria-label={`${cell.day} ${MONTHS[Number(cell.iso.slice(5, 7)) - 1]} ${cell.iso.slice(0, 4)}`}
                                    className={cn(
                                        'mx-auto flex size-9 items-center justify-center rounded-full text-[13px] tabular-nums transition-colors',
                                        isSelected
                                            ? 'bg-primary font-semibold text-white'
                                            : cn(cell.inMonth ? 'text-fg' : 'text-subtle/60', 'hover:bg-surface-muted', isToday && 'font-semibold text-primary ring-1 ring-primary/50 ring-inset'),
                                        'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent',
                                    )}
                                >
                                    {cell.day}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}

            <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
                {clearable ? (
                    <CloseButton as="button" type="button" onClick={() => onSelect('')} className="rounded-full px-3 py-1.5 text-[13px] font-medium text-muted transition-colors hover:bg-surface-muted hover:text-fg">
                        Hapus
                    </CloseButton>
                ) : (
                    <span />
                )}
                <button
                    type="button"
                    disabled={outOfRange(today)}
                    onClick={() => onSelect(today)}
                    className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-primary transition-colors hover:bg-primary/10 disabled:opacity-40"
                >
                    Hari ini
                </button>
            </div>
        </div>
    );
}
