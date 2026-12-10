import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { CalendarDays, CalendarX2, ChevronLeft, ChevronRight, Clock, DoorOpen, ExternalLink, LoaderCircle, MapPinned, Scale, Users, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { cn } from '@/lib/cn';
import { formatLongDate } from '@/lib/format';

import { NoTranslate } from './no-translate';
import type { Schedule, ScheduleItem } from './types';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** Warna klasifikasi: pidana merah, perdata hijau, lainnya netral. */
function classificationTone(value: string | null): string {
    const text = (value ?? '').toLowerCase();
    if (text.includes('pidana')) return 'bg-red-50 text-red-700 ring-red-200';
    if (text.includes('perdata')) return 'bg-emerald-50 text-emerald-800 ring-emerald-200';
    return 'bg-surface-muted text-muted ring-line';
}

function ClassificationBadge({ value }: { value: string | null }) {
    if (!value) return <span className="text-subtle">-</span>;
    return <span className={cn('inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ring-1 ring-inset', classificationTone(value))}>{value}</span>;
}

function toIso(date: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseIso(value: string): Date {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, (month ?? 1) - 1, day ?? 1);
}

function shiftDays(value: string, days: number): string {
    const date = parseIso(value);
    date.setDate(date.getDate() + days);
    return toIso(date);
}

interface Props {
    initial: Schedule;
    /** Sinkronkan tanggal ke URL (?tanggal=) — dipakai halaman penuh /jadwal-sidang. */
    syncUrl?: boolean;
    /** Tinggi maksimum daftar sebelum dapat digulir. */
    scrollable?: boolean;
}

/**
 * Jadwal sidang SIPP dengan navigasi tanggal tanpa memuat ulang halaman
 * (data dari GET /jadwal-sidang/data?tanggal=YYYY-MM-DD).
 */
export function CourtSchedule({ initial, syncUrl = false, scrollable = true }: Props) {
    const [schedule, setSchedule] = useState<Schedule>(initial);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const request = useRef<AbortController | null>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const firstCopy = useRef<HTMLTableSectionElement>(null);
    const [selected, setSelected] = useState<ScheduleItem | null>(null);
    const [hold, setHold] = useState(false);
    const today = toIso(new Date());
    const tomorrow = shiftDays(today, 1);

    useEffect(() => () => request.current?.abort(), []);

    const load = useCallback(
        async (date: string) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
            request.current?.abort();
            const controller = new AbortController();
            request.current = controller;
            setLoading(true);
            setFailed(false);
            try {
                const response = await fetch(`/jadwal-sidang/data?tanggal=${encodeURIComponent(date)}`, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error(String(response.status));
                setSchedule((await response.json()) as Schedule);
                if (syncUrl) window.history.replaceState(window.history.state, '', date === today ? '/jadwal-sidang' : `/jadwal-sidang?tanggal=${date}`);
            } catch (error) {
                if ((error as Error).name !== 'AbortError') setFailed(true);
            } finally {
                if (request.current === controller) setLoading(false);
            }
        },
        [syncUrl, today],
    );

    // Gulir otomatis ke bawah dan berulang terus (daftar digandakan agar sambungannya mulus). Berhenti saat
    // kursor/fokus/sentuh di dalam daftar, saat memuat, atau bila pengguna memilih "kurangi gerakan".
    const autoScroll = scrollable && !loading && !failed && schedule.available && schedule.items.length > 2;
    useEffect(() => {
        const el = scroller.current;
        if (!autoScroll || hold || !el) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let frame = 0;
        let last = performance.now();
        let offset = el.scrollTop;
        const step = (now: number) => {
            const loopHeight = firstCopy.current?.offsetHeight ?? 0;
            if (loopHeight > el.clientHeight * 0.5) {
                offset += ((now - last) / 1000) * 28;
                if (offset >= loopHeight) offset -= loopHeight;
                el.scrollTop = offset;
            }
            last = now;
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [autoScroll, hold, schedule]);

    const quick = [
        { label: 'Hari ini', value: today },
        { label: 'Besok', value: tomorrow },
    ];

    return (
        <div className="card overflow-hidden">
            {/* Header hijau pengadilan (#003A1E): navigasi tanggal & pilihan cepat. */}
            <div className="flex flex-col gap-2.5 bg-[#003A1E] p-3 text-white sm:gap-3 sm:p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => load(shiftDays(schedule.date, -1))}
                        aria-label="Hari sebelumnya"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full text-white/85 sm:size-10 ring-1 ring-white/30 ring-inset transition-colors hover:bg-white hover:text-[#003A1E]"
                    >
                        <ChevronLeft className="size-4" />
                    </button>
                    <div className="min-w-0 px-1.5">
                        <p className="text-[10px] font-semibold tracking-[0.14em] text-[#9fd8b6] uppercase sm:text-[11px]">Tanggal sidang</p>
                        <p className="truncate text-[13px] font-semibold text-white sm:text-sm" aria-live="polite">
                            {formatLongDate(parseIso(schedule.date))}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => load(shiftDays(schedule.date, 1))}
                        aria-label="Hari berikutnya"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full text-white/85 sm:size-10 ring-1 ring-white/30 ring-inset transition-colors hover:bg-white hover:text-[#003A1E]"
                    >
                        <ChevronRight className="size-4" />
                    </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                    {quick.map((item) => (
                        <button
                            key={item.label}
                            type="button"
                            onClick={() => load(item.value)}
                            aria-pressed={schedule.date === item.value}
                            className={cn(
                                'h-8 rounded-full px-3 text-[12px] font-medium transition-colors sm:h-9 sm:px-3.5 sm:text-[13px]',
                                schedule.date === item.value ? 'bg-gold text-gold-foreground' : 'bg-white/10 text-white/85 ring-1 ring-white/20 ring-inset hover:bg-white/20 hover:text-white',
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                    <DatePicker compact clearable={false} aria-label="Pilih tanggal sidang" className="w-[8.5rem] sm:w-40" value={schedule.date} onChange={(event) => event.target.value && load(event.target.value)} />
                </div>
            </div>

            <div
                ref={scroller}
                onMouseEnter={() => setHold(true)}
                onMouseLeave={() => setHold(false)}
                onFocus={() => setHold(true)}
                onBlur={() => setHold(false)}
                onTouchStart={() => setHold(true)}
                className={cn('relative bg-surface', scrollable && 'no-scrollbar max-h-[720px] overflow-y-auto overscroll-contain')}
            >
                {loading && (
                    <div className="absolute inset-0 z-10 flex items-start justify-center bg-surface/70 pt-10" aria-live="polite">
                        <span className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-[13px] text-white">
                            <LoaderCircle className="size-4 animate-spin" aria-hidden /> Memuat jadwal…
                        </span>
                    </div>
                )}

                {failed || !schedule.available ? (
                    <ScheduleMessage
                        title="Jadwal sidang belum dapat dimuat"
                        description="Silakan lihat jadwal persidangan langsung di Sistem Informasi Penelusuran Perkara (SIPP)."
                        sippUrl={schedule.sippUrl}
                    />
                ) : schedule.items.length === 0 ? (
                    <ScheduleMessage
                        title="Tidak ada jadwal sidang pada tanggal ini"
                        description={
                            schedule.previousDate || schedule.nextDate
                                ? 'Lihat tanggal terdekat yang memiliki jadwal sidang, atau periksa SIPP untuk informasi perkara lengkap.'
                                : 'Pilih tanggal lain atau periksa SIPP untuk informasi perkara lengkap.'
                        }
                        sippUrl={schedule.sippUrl}
                    >
                        {(schedule.nextDate || schedule.previousDate) && (
                            <div className="flex flex-wrap justify-center gap-2">
                                {schedule.previousDate && (
                                    <button
                                        type="button"
                                        onClick={() => load(schedule.previousDate as string)}
                                        className={buttonClasses({ variant: schedule.nextDate ? 'secondary' : 'primary', size: 'sm' })}
                                    >
                                        <ChevronLeft className="size-4" aria-hidden />
                                        <span>
                                            <span className="sr-only">Jadwal sebelumnya: </span>
                                            {formatLongDate(parseIso(schedule.previousDate))}
                                        </span>
                                    </button>
                                )}
                                {schedule.nextDate && (
                                    <button type="button" onClick={() => load(schedule.nextDate as string)} className={buttonClasses({ variant: 'primary', size: 'sm' })}>
                                        <span>
                                            <span className="sr-only">Jadwal berikutnya: </span>
                                            {formatLongDate(parseIso(schedule.nextDate))}
                                        </span>
                                        <ChevronRight className="size-4" aria-hidden />
                                    </button>
                                )}
                            </div>
                        )}
                    </ScheduleMessage>
                ) : (
                    <table className="w-full border-separate border-spacing-0 text-left text-[13px]">
                        <caption className="sr-only">Jadwal sidang {formatLongDate(parseIso(schedule.date))}, {schedule.items.length} agenda. Pilih baris untuk melihat detail.</caption>
                        <thead className="sticky top-0 z-[1] bg-[#eef6f1] text-[11px] font-semibold tracking-wide text-[#003A1E] uppercase">
                            <tr>
                                <th scope="col" className="w-20 border-b border-[#003A1E]/15 px-4 py-3">Jam</th>
                                <th scope="col" className="border-b border-[#003A1E]/15 px-3 py-3">Nomor Perkara</th>
                                <th scope="col" className="hidden border-b border-[#003A1E]/15 px-3 py-3 sm:table-cell">Klasifikasi</th>
                                <th scope="col" className="hidden border-b border-[#003A1E]/15 px-3 py-3 md:table-cell">Agenda</th>
                                <th scope="col" className="hidden border-b border-[#003A1E]/15 px-3 py-3 lg:table-cell">Ruangan</th>
                            </tr>
                        </thead>
                        <tbody ref={firstCopy}>
                            {schedule.items.map((item) => (
                                <ScheduleRow key={item.id} item={item} onOpen={setSelected} />
                            ))}
                        </tbody>
                        {autoScroll && (
                            <tbody aria-hidden inert>
                                {schedule.items.map((item) => (
                                    <ScheduleRow key={item.id} item={item} onOpen={setSelected} />
                                ))}
                            </tbody>
                        )}
                    </table>
                )}
            </div>

            <ScheduleDialog item={selected} onClose={() => setSelected(null)} />

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2.5 text-[11px] text-muted sm:px-4 sm:py-3 sm:text-xs">
                <span>
                    {schedule.available && schedule.items.length > 0 && (
                        <span className="mr-2 inline-flex items-center gap-1.5">
                            <span className="size-2 rounded-full bg-[#0f8a4b] motion-safe:animate-pulse" aria-hidden />
                            <span className="font-semibold text-fg">{schedule.items.length}</span> agenda ·
                        </span>
                    )}
                    Sumber: <NoTranslate>SIPP Pengadilan Negeri Gunung Sugih</NoTranslate>
                </span>
                <a href={schedule.sippUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                    Buka <NoTranslate>SIPP</NoTranslate> <ExternalLink className="size-3.5" aria-hidden />
                </a>
            </div>
        </div>
    );
}

function ScheduleRow({ item, onOpen }: { item: ScheduleItem; onOpen: (item: ScheduleItem) => void }) {
    return (
        <tr
            tabIndex={0}
            onClick={() => onOpen(item)}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onOpen(item);
                }
            }}
            aria-label={`Detail sidang ${item.caseNumber}`}
            className="group cursor-pointer align-top outline-none even:bg-surface-muted/40 hover:bg-[#eef6f1] focus-visible:bg-[#eef6f1]"
        >
            <td className="border-b border-line px-4 py-3.5 font-semibold whitespace-nowrap text-fg tabular-nums">{item.time ?? '-'}</td>
            <td className="border-b border-line px-3 py-3.5">
                <span className="block font-semibold break-words text-fg group-hover:text-[#003A1E]">{item.caseNumber}</span>
                {item.caseType && <span className="block text-xs text-muted">{item.caseType}</span>}
                <span className="mt-1.5 flex flex-wrap gap-1 sm:hidden">
                    <ClassificationBadge value={item.classification} />
                </span>
                {item.agenda && <span className="mt-1 block text-xs text-fg md:hidden">{item.agenda}</span>}
                {(item.postponed || item.mobile) && (
                    <span className="mt-1.5 flex flex-wrap gap-1">
                        {item.postponed && <Badge tone="warning">Ditunda</Badge>}
                        {item.mobile && <Badge tone="neutral">Sidang keliling</Badge>}
                    </span>
                )}
            </td>
            <td className="hidden border-b border-line px-3 py-3.5 sm:table-cell">
                <ClassificationBadge value={item.classification} />
            </td>
            <td className="hidden border-b border-line px-3 py-3.5 text-fg md:table-cell">{item.agenda ?? '-'}</td>
            <td className="hidden border-b border-line px-3 py-3.5 text-muted lg:table-cell">{item.room ?? '-'}</td>
        </tr>
    );
}

function ScheduleDialog({ item, onClose }: { item: ScheduleItem | null; onClose: () => void }) {
    const [shown, setShown] = useState<ScheduleItem | null>(item);
    useEffect(() => {
        if (item) setShown(item);
    }, [item]);
    const date = shown ? parseIso(shown.date) : null;

    return (
        <Dialog open={item !== null} onClose={onClose} className="relative z-[60]">
            <DialogBackdrop transition className="fixed inset-0 bg-ink/60 transition-opacity duration-200 data-closed:opacity-0" />
            <div className="fixed inset-0 flex items-end justify-center p-0 sm:items-center sm:p-4">
                <DialogPanel
                    transition
                    className="max-h-[90svh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface shadow-2xl transition duration-200 data-closed:translate-y-6 data-closed:opacity-0 sm:rounded-3xl"
                >
                    {shown && date && (
                        <>
                            <div className="flex items-start gap-4 bg-[#003A1E] p-5 text-white">
                                <div className="flex w-16 shrink-0 flex-col overflow-hidden rounded-xl bg-white text-center">
                                    <span className="bg-gold py-0.5 text-[10px] font-semibold text-gold-foreground">{DAYS[date.getDay()]}</span>
                                    <span className="font-display py-1 text-2xl leading-none font-semibold text-[#003A1E] tabular-nums">{date.getDate()}</span>
                                    <span className="pb-1 text-[10px] text-[#003A1E]/70">
                                        {MONTHS[date.getMonth()]} {date.getFullYear()}
                                    </span>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#9fd8b6] uppercase sm:text-[11px]">Detail sidang</p>
                                    <DialogTitle className="mt-1 font-display text-lg leading-snug font-semibold break-words">{shown.caseNumber}</DialogTitle>
                                    {shown.caseType && <p className="text-[13px] text-white/75">{shown.caseType}</p>}
                                </div>
                                <button type="button" onClick={onClose} aria-label="Tutup" className="flex size-9 shrink-0 items-center justify-center rounded-full text-white/80 ring-1 ring-white/30 ring-inset hover:bg-white hover:text-[#003A1E]">
                                    <X className="size-4" />
                                </button>
                            </div>
                            <dl className="divide-y divide-line px-5 text-sm">
                                <DetailRow icon={<Clock />} label="Waktu">
                                    {formatLongDate(date)}
                                    {shown.time && `, pukul ${shown.time} WIB`}
                                </DetailRow>
                                <DetailRow icon={<Scale />} label="Klasifikasi">
                                    <span className="flex flex-wrap gap-1.5">
                                        <ClassificationBadge value={shown.classification} />
                                        {shown.postponed && <Badge tone="warning">Ditunda</Badge>}
                                        {shown.mobile && <Badge tone="neutral">Sidang keliling</Badge>}
                                    </span>
                                </DetailRow>
                                <DetailRow icon={<CalendarDays />} label="Agenda">{shown.agenda ?? '-'}</DetailRow>
                                <DetailRow icon={<DoorOpen />} label="Ruangan">{shown.room ?? '-'}</DetailRow>
                                <DetailRow icon={<Users />} label="Para pihak">{shown.parties ?? '-'}</DetailRow>
                                {shown.mobile && <DetailRow icon={<MapPinned />} label="Lokasi">Persidangan di luar gedung pengadilan (sidang keliling)</DetailRow>}
                            </dl>
                            <div className="flex justify-end gap-2 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                                <button type="button" onClick={onClose} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                                    Tutup
                                </button>
                            </div>
                        </>
                    )}
                </DialogPanel>
            </div>
        </Dialog>
    );
}

function DetailRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
    return (
        <div className="flex gap-3 py-3.5">
            <dt className="flex w-28 shrink-0 items-start gap-2 text-[13px] text-muted [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:text-subtle">
                {icon}
                {label}
            </dt>
            <dd className="min-w-0 flex-1 break-words text-fg">{children}</dd>
        </div>
    );
}

function ScheduleMessage({ title, description, sippUrl, children }: { title: string; description: string; sippUrl: string; children?: ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-2.5 px-4 py-7 text-center sm:gap-3 sm:py-10">
            <span className="flex size-10 items-center justify-center rounded-xl bg-surface-muted text-subtle sm:size-12 sm:rounded-2xl">
                <CalendarX2 className="size-5 sm:size-6" aria-hidden />
            </span>
            <div>
                <p className="text-[13px] font-semibold text-fg sm:text-sm">{title}</p>
                <p className="mt-1 max-w-sm text-[12px] leading-relaxed text-muted sm:text-[13px]">{description}</p>
            </div>
            {children}
            <a href={sippUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonClasses({ variant: children ? 'ghost' : 'secondary', size: 'sm' }), children && 'text-primary')}>
                Lihat di <NoTranslate>SIPP</NoTranslate> <ExternalLink className="size-3.5" aria-hidden />
            </a>
        </div>
    );
}

export function ScheduleSkeleton() {
    return (
        <div className="card p-4" aria-busy="true" aria-label="Memuat jadwal sidang">
            <div className="mb-4 h-10 w-64 max-w-full animate-pulse rounded-full bg-surface-muted" />
            <div className="flex flex-col gap-2">
                {Array.from({ length: 6 }, (_, index) => (
                    <div key={index} className="h-12 animate-pulse rounded-xl bg-surface-muted" />
                ))}
            </div>
        </div>
    );
}
