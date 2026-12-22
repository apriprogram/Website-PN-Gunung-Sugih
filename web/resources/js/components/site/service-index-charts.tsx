/**
 * Grafik Indeks Pelayanan Publik (SVG murni, tanpa library): ringan, tajam di semua ukuran, dan
 * tetap terbaca pembaca layar lewat <title>/aria-label + tabel data di halaman.
 */
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { useId, useState } from 'react';

import { cn } from '@/lib/cn';
import { formatPercent, formatScore, GRADE_TONE, quarterLabel, type SiteIndexEntry } from '@/lib/service-index';

const periodLabel = (e: SiteIndexEntry) => `${quarterLabel(e.quarter)} ${e.year}`;

/** Meter setengah lingkaran: persen nilai terbaru. */
export function ScoreGauge({ percent, className }: { percent: number; className?: string }) {
    const r = 80;
    const length = Math.PI * r;
    const filled = (Math.min(100, Math.max(0, percent)) / 100) * length;
    const gradient = useId();

    return (
        <svg viewBox="0 0 200 112" className={cn('w-full', className)} aria-hidden>
            <defs>
                <linearGradient id={gradient} x1="0" x2="1">
                    <stop offset="0" stopColor="var(--color-gold)" />
                    <stop offset="1" stopColor="var(--color-primary)" />
                </linearGradient>
            </defs>
            <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--color-line)" strokeWidth="14" strokeLinecap="round" />
            <path
                d="M20 100 A80 80 0 0 1 180 100"
                fill="none"
                stroke={`url(#${gradient})`}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${filled} ${length}`}
                className="sic-gauge"
                style={{ ['--sic-len' as string]: length }}
            />
        </svg>
    );
}

/** Grafik garis/area tren persen per triwulan (semua periode, urut waktu). */
export function TrendChart({ entries, className }: { entries: SiteIndexEntry[]; className?: string }) {
    const [hover, setHover] = useState<number | null>(null);
    const gradient = useId();
    const data = entries.slice(-12);
    if (data.length === 0) return null;

    const W = 640;
    const H = 240;
    const pad = { l: 40, r: 16, t: 20, b: 36 };
    const values = data.map((e) => e.percent);
    const min = Math.max(0, Math.floor((Math.min(...values) - 4) / 5) * 5);
    const max = 100;
    const x = (i: number) => pad.l + (data.length === 1 ? (W - pad.l - pad.r) / 2 : (i / (data.length - 1)) * (W - pad.l - pad.r));
    const y = (v: number) => pad.t + (1 - (v - min) / (max - min || 1)) * (H - pad.t - pad.b);
    const points = data.map((e, i) => `${x(i)},${y(e.percent)}`).join(' ');
    const area = `M${x(0)},${H - pad.b} L${points.replace(/ /g, ' L')} L${x(data.length - 1)},${H - pad.b} Z`;
    const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) / 4) * i);
    const active = hover ?? data.length - 1;

    return (
        <div className={cn('relative', className)}>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Tren nilai: ${data.map((e) => `${periodLabel(e)} ${formatPercent(e.percent)}`).join(', ')}`}>
                <defs>
                    <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="var(--color-primary)" stopOpacity="0.22" />
                        <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" />
                    </linearGradient>
                </defs>
                {ticks.map((t) => (
                    <g key={t}>
                        <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeDasharray="3 4" />
                        <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="fill-muted text-[11px]">
                            {Math.round(t)}
                        </text>
                    </g>
                ))}
                <path d={area} fill={`url(#${gradient})`} />
                <polyline points={points} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="sic-line" />
                {data.map((e, i) => (
                    <g key={`${e.year}-${e.quarter}`}>
                        <circle cx={x(i)} cy={y(e.percent)} r={i === active ? 6 : 4} fill={i === active ? 'var(--color-primary)' : 'var(--color-surface)'} stroke="var(--color-primary)" strokeWidth="2.5" />
                        <text x={x(i)} y={H - 12} textAnchor="middle" className={cn('text-[11px]', i === active ? 'fill-fg font-semibold' : 'fill-muted')}>
                            {quarterLabel(e.quarter).replace('TW ', '')}·{String(e.year).slice(2)}
                        </text>
                        {/* Area sentuh lebar agar mudah dipilih di HP. */}
                        <rect x={x(i) - 22} y={pad.t} width={44} height={H - pad.t - pad.b + 24} fill="transparent" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => setHover(i)} />
                    </g>
                ))}
            </svg>
            <div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-xl bg-ink px-2.5 py-1.5 text-center text-white shadow-float"
                style={{ left: `${(x(active) / W) * 100}%`, top: `${(y(data[active].percent) / H) * 100}%`, marginTop: -10 }}
            >
                <div className="text-[10px] text-white/70">{periodLabel(data[active])}</div>
                <div className="text-[13px] font-semibold tabular-nums">{formatPercent(data[active].percent)}</div>
            </div>
        </div>
    );
}

/** Batang vertikal TW I–IV untuk satu tahun (triwulan kosong tampil sebagai batang abu tipis). */
export function QuarterBars({ entries, year, compact = false, className }: { entries: SiteIndexEntry[]; year: number; compact?: boolean; className?: string }) {
    const byQuarter = [1, 2, 3, 4].map((q) => entries.find((e) => e.year === year && e.quarter === q) ?? null);

    return (
        <div className={cn('grid grid-cols-4 items-end gap-2', compact ? 'h-20' : 'h-44', className)} role="list" aria-label={`Nilai per triwulan ${year}`}>
            {byQuarter.map((entry, i) => (
                <div key={i} role="listitem" className="flex h-full flex-col items-center justify-end gap-1.5">
                    <span className={cn('font-semibold tabular-nums', compact ? 'text-[10px]' : 'text-xs', entry ? 'text-fg' : 'text-muted')}>{entry ? formatScore(entry.score) : '–'}</span>
                    <div className="flex w-full flex-1 items-end overflow-hidden rounded-lg bg-surface-muted">
                        <div
                            className={cn('sic-bar w-full rounded-lg', entry ? 'bg-gradient-to-t from-primary to-[#d9542f]' : '')}
                            style={{ height: entry ? `${Math.max(8, ((entry.score - 1) / 3) * 100)}%` : '0%', animationDelay: `${i * 70}ms` }}
                            title={entry ? `${quarterLabel(i + 1)} ${year}: ${formatScore(entry.score)} (${formatPercent(entry.percent)})` : `${quarterLabel(i + 1)} ${year}: belum ada data`}
                        />
                    </div>
                    <span className={cn('text-muted', compact ? 'text-[10px]' : 'text-[11px] font-medium')}>{quarterLabel(i + 1)}</span>
                </div>
            ))}
        </div>
    );
}

/** Batang horizontal nilai 9 unsur pelayanan (skala 1–4). */
export function ElementBars({ labels, values }: { labels: string[]; values: (number | null)[] }) {
    const filled = values.filter((v): v is number => v !== null);
    const lowest = filled.length > 0 ? Math.min(...filled) : null;

    return (
        <ol className="flex flex-col gap-3">
            {labels.map((label, i) => {
                const value = values[i] ?? null;
                return (
                    <li key={label} className="grid grid-cols-[1.75rem_minmax(0,1fr)_3rem] items-center gap-x-3 gap-y-1 sm:grid-cols-[1.75rem_minmax(0,14rem)_minmax(0,1fr)_3rem]">
                        <span className="flex size-7 items-center justify-center rounded-lg bg-primary-soft text-[11px] font-semibold text-primary">U{i + 1}</span>
                        <span className="truncate text-[13px] text-fg" title={label}>
                            {label}
                        </span>
                        <div className="col-span-3 col-start-1 row-start-2 h-2.5 overflow-hidden rounded-full bg-surface-muted sm:col-span-1 sm:col-start-3 sm:row-start-1">
                            <div
                                className={cn('sic-bar-x h-full rounded-full', value !== null && value === lowest && filled.length > 1 ? 'bg-gold' : 'bg-primary')}
                                style={{ width: value !== null ? `${((value - 1) / 3) * 100}%` : '0%', animationDelay: `${i * 50}ms` }}
                            />
                        </div>
                        <span className="col-start-3 row-start-1 text-right text-[13px] font-semibold text-fg tabular-nums sm:col-start-4">{value !== null ? formatScore(value) : '–'}</span>
                    </li>
                );
            })}
        </ol>
    );
}

/** Donat sebaran responden laki-laki / perempuan. */
export function GenderDonut({ male, female }: { male: number; female: number }) {
    const total = male + female;
    const r = 42;
    const c = 2 * Math.PI * r;
    const maleLength = total > 0 ? (male / total) * c : 0;

    return (
        <div className="flex items-center gap-4">
            <svg viewBox="0 0 110 110" className="size-24 shrink-0 -rotate-90" role="img" aria-label={`Laki-laki ${male}, perempuan ${female}`}>
                <circle cx="55" cy="55" r={r} fill="none" stroke="var(--color-gold)" strokeWidth="14" />
                <circle cx="55" cy="55" r={r} fill="none" stroke="var(--color-primary)" strokeWidth="14" strokeDasharray={`${maleLength} ${c}`} />
            </svg>
            <dl className="flex flex-col gap-1.5 text-[13px]">
                <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-primary" aria-hidden />
                    <dt className="text-muted">Laki-laki</dt>
                    <dd className="font-semibold text-fg tabular-nums">{male}</dd>
                </div>
                <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-gold" aria-hidden />
                    <dt className="text-muted">Perempuan</dt>
                    <dd className="font-semibold text-fg tabular-nums">{female}</dd>
                </div>
            </dl>
        </div>
    );
}

export function TrendBadge({ latest, previous, className }: { latest: SiteIndexEntry; previous: SiteIndexEntry | null; className?: string }) {
    if (!previous) return null;
    const diff = Math.round((latest.percent - previous.percent) * 100) / 100;
    const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
    return (
        <span className={cn('inline-flex items-center gap-1 text-[12px] font-medium', diff > 0 ? 'text-emerald-700' : diff < 0 ? 'text-red-700' : 'text-muted', className)}>
            <Icon className="size-3.5" aria-hidden />
            {diff === 0 ? 'Tetap' : `${diff > 0 ? 'Naik' : 'Turun'} ${Math.abs(diff).toLocaleString('id-ID', { maximumFractionDigits: 2 })} poin`} dari {quarterLabel(previous.quarter)} {previous.year}
        </span>
    );
}

export function GradeBadge({ entry, className }: { entry: SiteIndexEntry; className?: string }) {
    return (
        <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset', GRADE_TONE[entry.category.grade], className)}>
            {entry.category.grade} · {entry.category.label}
        </span>
    );
}

/** Indeks Pelayanan Publik: ringkasan 3 indeks, grafik tren & triwulan, 9 unsur IKM, responden, rekap, dan laporan. */
