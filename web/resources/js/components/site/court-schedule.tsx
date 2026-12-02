import { CalendarDays, CalendarX2, ChevronLeft, ChevronRight, Clock, DoorOpen, ExternalLink, LoaderCircle, MapPinned, Users } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { cn } from '@/lib/cn';
import { formatLongDate } from '@/lib/format';

import { NoTranslate } from './no-translate';
import type { Schedule, ScheduleItem } from './types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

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

    const quick = [
        { label: 'Hari ini', value: today },
        { label: 'Besok', value: tomorrow },
    ];

    return (
        <div className="card overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => load(shiftDays(schedule.date, -1))}
                        aria-label="Hari sebelumnya"
                        className="flex size-10 items-center justify-center rounded-full text-muted ring-1 ring-line ring-inset hover:bg-surface-muted hover:text-fg"
                    >
                        <ChevronLeft className="size-4" />
                    </button>
                    <div className="min-w-0 px-1.5">
                        <p className="text-[11px] font-semibold tracking-[0.14em] text-subtle uppercase">Tanggal sidang</p>
                        <p className="truncate text-sm font-semibold text-fg" aria-live="polite">
                            {formatLongDate(parseIso(schedule.date))}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => load(shiftDays(schedule.date, 1))}
                        aria-label="Hari berikutnya"
                        className="flex size-10 items-center justify-center rounded-full text-muted ring-1 ring-line ring-inset hover:bg-surface-muted hover:text-fg"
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
                                'h-9 rounded-full px-3.5 text-[13px] font-medium transition-colors',
                                schedule.date === item.value ? 'bg-primary text-white' : 'bg-surface-muted text-muted hover:text-fg',
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                    <DatePicker compact clearable={false} aria-label="Pilih tanggal sidang" className="w-40" value={schedule.date} onChange={(event) => event.target.value && load(event.target.value)} />
                </div>
            </div>

            <div className={cn('relative p-4 sm:p-5', scrollable && 'max-h-[560px] overflow-y-auto overscroll-contain')}>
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
                    <>
                        <p className="mb-3 text-[13px] text-muted">
                            <span className="font-semibold text-fg">{schedule.items.length}</span> agenda persidangan
                        </p>
                        <ul className="grid gap-4 md:grid-cols-2">
                            {schedule.items.map((item) => (
                                <li key={item.id}>
                                    <ScheduleCard item={item} />
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-xs text-muted">
                <span>
                    Sumber: <NoTranslate>SIPP Pengadilan Negeri Gunung Sugih</NoTranslate>
                </span>
                <a href={schedule.sippUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                    Buka <NoTranslate>SIPP</NoTranslate> <ExternalLink className="size-3.5" aria-hidden />
                </a>
            </div>
        </div>
    );
}

function ScheduleCard({ item }: { item: ScheduleItem }) {
    const date = parseIso(item.date);

    return (
        <article className="flex h-full gap-4 rounded-2xl bg-surface p-4 ring-1 ring-line ring-inset">
            <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary-soft py-2 text-primary">
                <span className="font-display text-2xl leading-none font-semibold text-primary tabular-nums">{date.getDate()}</span>
                <span className="mt-1 text-[11px] text-primary/75">
                    {MONTHS[date.getMonth()]} {date.getFullYear()}
                </span>
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                    {item.time && (
                        <Badge tone="neutral">
                            <Clock className="size-3" aria-hidden /> {item.time} WIB
                        </Badge>
                    )}
                    {item.classification && <Badge tone="primary">{item.classification}</Badge>}
                    {item.mobile && <Badge tone="neutral">Sidang keliling</Badge>}
                    {item.postponed && <Badge tone="warning">Ditunda</Badge>}
                </div>
                <h3 className="mt-1.5 text-sm font-semibold break-words text-fg">{item.caseNumber}</h3>
                {item.caseType && <p className="text-xs text-muted">{item.caseType}</p>}
                <dl className="mt-2 flex flex-col gap-1 text-xs text-muted">
                    {item.agenda && (
                        <div className="flex gap-1.5">
                            <dt className="shrink-0">
                                <CalendarDays className="mt-px size-3.5 text-subtle" aria-label="Agenda" />
                            </dt>
                            <dd className="text-fg">{item.agenda}</dd>
                        </div>
                    )}
                    {item.room && (
                        <div className="flex gap-1.5">
                            <dt className="shrink-0">
                                <DoorOpen className="mt-px size-3.5 text-subtle" aria-label="Ruangan" />
                            </dt>
                            <dd>{item.room}</dd>
                        </div>
                    )}
                    {item.parties && (
                        <div className="flex gap-1.5">
                            <dt className="shrink-0">
                                <Users className="mt-px size-3.5 text-subtle" aria-label="Para pihak" />
                            </dt>
                            <dd className="line-clamp-2">{item.parties}</dd>
                        </div>
                    )}
                    {item.mobile && (
                        <div className="flex gap-1.5">
                            <dt className="shrink-0">
                                <MapPinned className="mt-px size-3.5 text-subtle" aria-label="Lokasi" />
                            </dt>
                            <dd>Persidangan di luar gedung pengadilan (sidang keliling)</dd>
                        </div>
                    )}
                </dl>
            </div>
        </article>
    );
}

function ScheduleMessage({ title, description, sippUrl, children }: { title: string; description: string; sippUrl: string; children?: ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-subtle">
                <CalendarX2 className="size-6" aria-hidden />
            </span>
            <div>
                <p className="text-sm font-semibold text-fg">{title}</p>
                <p className="mt-1 max-w-sm text-[13px] text-muted">{description}</p>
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
            <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="h-28 animate-pulse rounded-2xl bg-surface-muted" />
                ))}
            </div>
        </div>
    );
}
