import { ArrowUpRight, ChartColumn, ClipboardCheck, FileText, Users } from 'lucide-react';
import { useMemo, useState } from 'react';

import { PageHero } from '@/components/site/page-hero';
import { ElementBars, GenderDonut, GradeBadge, QuarterBars, ScoreGauge, TrendBadge, TrendChart } from '@/components/site/service-index-charts';
import { EmptyState } from '@/components/ui/empty-state';
import SiteLayout from '@/layouts/site-layout';
import { cn } from '@/lib/cn';
import { formatPercent, formatScore, GRADE_TONE, quarterLabel, type IndexType, type ServiceIndexData, type SiteIndexType } from '@/lib/service-index';

const TITLE = 'Indeks Pelayanan Publik';
const DESCRIPTION = 'Hasil survei kepuasan masyarakat, persepsi anti korupsi, dan persepsi kualitas pelayanan Pengadilan Negeri Gunung Sugih per triwulan.';

/** Selisih terhadap triwulan sebelumnya (poin persen). */
export default function ServiceIndexPage({ types, elements, hasData }: ServiceIndexData) {
    const firstWithData = types.find((t) => t.latest)?.key ?? 'ikm';
    const [active, setActive] = useState<IndexType>(firstWithData);
    const current = types.find((t) => t.key === active) ?? types[0];

    return (
        <SiteLayout title={TITLE} description={DESCRIPTION}>
            <PageHero title={TITLE} description={DESCRIPTION} breadcrumbs={[{ label: 'Layanan Publik' }, { label: TITLE }]} />

            <section className="container-page py-10 sm:py-14">
                {!hasData ? (
                    <div className="card">
                        <EmptyState icon={<ChartColumn />} title="Data indeks belum tersedia" description="Hasil survei triwulan akan ditampilkan setelah diunggah oleh petugas." />
                    </div>
                ) : (
                    <div className="flex flex-col gap-6 sm:gap-8">
                        {/* Ringkasan 3 indeks; sekaligus tab pemilih. */}
                        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4" role="tablist" aria-label="Jenis indeks">
                            {types.map((type) => (
                                <SummaryTab key={type.key} type={type} selected={type.key === active} onSelect={() => setActive(type.key)} />
                            ))}
                        </div>

                        <IndexDetail key={current.key} type={current} elements={elements} />
                        <CategoryLegend />
                    </div>
                )}
            </section>
        </SiteLayout>
    );
}

function SummaryTab({ type, selected, onSelect }: { type: SiteIndexType; selected: boolean; onSelect: () => void }) {
    const latest = type.latest;
    return (
        <button
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={onSelect}
            className={cn(
                'card flex flex-col items-start gap-2 p-4 text-left transition-[box-shadow,background-color] sm:p-5',
                selected ? 'bg-primary text-white ring-2 ring-primary' : 'hover:ring-2 hover:ring-primary/30',
            )}
        >
            <span className={cn('text-[11px] font-semibold tracking-wide uppercase', selected ? 'text-white/75' : 'text-primary')}>{type.short}</span>
            <span className={cn('text-[13px] leading-snug font-semibold', selected ? 'text-white' : 'text-fg')}>{type.label}</span>
            {latest ? (
                <span className="flex items-baseline gap-2 tabular-nums">
                    <span className="font-display text-2xl font-semibold">{formatScore(latest.score)}</span>
                    <span className={cn('text-[13px]', selected ? 'text-white/80' : 'text-muted')}>
                        {formatPercent(latest.percent)} · {quarterLabel(latest.quarter)} {latest.year}
                    </span>
                </span>
            ) : (
                <span className={cn('text-[13px]', selected ? 'text-white/80' : 'text-muted')}>Belum ada data</span>
            )}
        </button>
    );
}

function IndexDetail({ type, elements }: { type: SiteIndexType; elements: string[] }) {
    const years = useMemo(() => [...new Set(type.entries.map((e) => e.year))].sort((a, b) => b - a), [type.entries]);
    const [year, setYear] = useState(years[0] ?? new Date().getFullYear());
    const latest = type.latest;

    if (!latest) {
        return (
            <div className="card">
                <EmptyState icon={<ChartColumn />} title={`Data ${type.short} belum tersedia`} description="Hasil survei akan ditampilkan setelah diunggah oleh petugas." />
            </div>
        );
    }

    const hasElements = type.key === 'ikm' && latest.elements.some((v) => v !== null);
    const hasGender = latest.male !== null && latest.female !== null && latest.male + latest.female > 0;
    const documents = [...type.entries].reverse().filter((e) => e.reportUrl || e.followUpUrl);

    return (
        <div role="tabpanel" aria-label={type.label} className="flex flex-col gap-6 sm:gap-8">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
                {/* Nilai terbaru */}
                <div className="card flex flex-col items-center p-5 text-center sm:p-6">
                    <p className="text-[12px] font-semibold tracking-wide text-muted uppercase">
                        Nilai {type.short} {quarterLabel(latest.quarter)} {latest.year}
                    </p>
                    <div className="relative mt-2 w-full max-w-[15rem]">
                        <ScoreGauge percent={latest.percent} />
                        <div className="absolute inset-x-0 bottom-1 flex flex-col items-center">
                            <span className="font-display text-4xl leading-none font-semibold text-fg tabular-nums">{formatScore(latest.score)}</span>
                            <span className="mt-1 text-[13px] text-muted tabular-nums">{formatPercent(latest.percent)}</span>
                        </div>
                    </div>
                    <GradeBadge entry={latest} className="mt-3" />
                    <TrendBadge latest={latest} previous={type.previous} className="mt-2" />
                </div>

                {/* Responden */}
                <div className="card flex flex-col p-5 sm:p-6">
                    <h2 className="flex items-center gap-2 font-display text-[15px] font-semibold text-fg">
                        <Users className="size-4 text-primary" aria-hidden /> Responden
                    </h2>
                    <p className="mt-3 font-display text-4xl font-semibold text-fg tabular-nums">{latest.respondents ?? '–'}</p>
                    <p className="text-[13px] text-muted">
                        orang pada {quarterLabel(latest.quarter)} {latest.year}
                    </p>
                    {hasGender && <div className="mt-4">{<GenderDonut male={latest.male ?? 0} female={latest.female ?? 0} />}</div>}
                </div>

                {/* Ajakan survei */}
                <div className="card flex flex-col justify-between gap-4 bg-ink p-5 text-white sm:p-6">
                    <div>
                        <ClipboardCheck className="size-6 text-gold" aria-hidden />
                        <h2 className="mt-3 font-display text-lg leading-snug font-semibold">Bantu kami meningkatkan pelayanan</h2>
                        <p className="mt-1.5 text-[13px] text-white/70">{type.description} Penilaian Anda bersifat anonim.</p>
                    </div>
                    {type.surveyUrl ? (
                        <a href={type.surveyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center justify-center gap-1.5 self-start rounded-full bg-gold px-5 text-[13px] font-semibold text-ink transition-colors hover:bg-white">
                            Isi survei {type.short} <ArrowUpRight className="size-4" aria-hidden />
                        </a>
                    ) : (
                        <p className="text-[12px] text-white/60">Survei tersedia di layar PTSP pengadilan.</p>
                    )}
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <div className="card p-5 sm:p-6">
                    <h2 className="font-display text-[15px] font-semibold text-fg">Tren nilai {type.short} (%)</h2>
                    <p className="mb-3 text-[12px] text-muted">Per triwulan, sentuh titik untuk melihat nilainya.</p>
                    <TrendChart entries={type.entries} />
                </div>
                <div className="card p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="font-display text-[15px] font-semibold text-fg">Per triwulan</h2>
                        {years.length > 1 && (
                            <select
                                aria-label="Pilih tahun"
                                value={year}
                                onChange={(e) => setYear(Number(e.target.value))}
                                className="h-9 rounded-full bg-surface-muted px-3 text-[13px] font-semibold text-fg ring-1 ring-line ring-inset"
                            >
                                {years.map((y) => (
                                    <option key={y} value={y}>
                                        {y}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                    <QuarterBars key={year} entries={type.entries} year={year} />
                </div>
            </div>

            {hasElements && (
                <div className="card p-5 sm:p-6">
                    <h2 className="font-display text-[15px] font-semibold text-fg">Nilai 9 unsur pelayanan</h2>
                    <p className="mb-5 text-[12px] text-muted">
                        {quarterLabel(latest.quarter)} {latest.year}, skala 1–4 (PermenPAN-RB No. 14 Tahun 2017). Warna emas menandai unsur dengan nilai terendah sebagai prioritas perbaikan.
                    </p>
                    <ElementBars labels={elements} values={latest.elements} />
                </div>
            )}

            <RecapTable type={type} years={years} />

            {documents.length > 0 && (
                <div className="card p-5 sm:p-6">
                    <h2 className="mb-3 font-display text-[15px] font-semibold text-fg">Laporan & tindak lanjut</h2>
                    <ul className="divide-y divide-line">
                        {documents.map((entry) => (
                            <li key={`${entry.year}-${entry.quarter}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                <span className="flex items-center gap-2.5 text-[13px] font-semibold text-fg">
                                    <FileText className="size-4 text-primary" aria-hidden />
                                    Laporan {type.short} {quarterLabel(entry.quarter)} {entry.year}
                                </span>
                                <span className="flex flex-wrap gap-2">
                                    {entry.reportUrl && <DocLink href={entry.reportUrl}>Laporan survei</DocLink>}
                                    {entry.followUpUrl && <DocLink href={entry.followUpUrl}>Tindak lanjut</DocLink>}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function DocLink({ href, children }: { href: string; children: string }) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-semibold text-primary ring-1 ring-line ring-inset transition-colors hover:bg-primary-soft">
            {children} <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
    );
}

/** Rekap tahun × triwulan (juga menjadi alternatif teks untuk grafik). */
function RecapTable({ type, years }: { type: SiteIndexType; years: number[] }) {
    return (
        <div className="card overflow-hidden p-0">
            <h2 className="px-5 pt-5 font-display text-[15px] font-semibold text-fg sm:px-6">Rekapitulasi {type.short}</h2>
            <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-[13px]">
                    <thead className="bg-surface-muted text-xs text-muted">
                        <tr>
                            <th className="px-5 py-3 font-semibold sm:px-6">Tahun</th>
                            {[1, 2, 3, 4].map((q) => (
                                <th key={q} className="px-3 py-3 font-semibold">
                                    {quarterLabel(q)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {years.map((y) => (
                            <tr key={y}>
                                <th className="px-5 py-3 font-semibold text-fg sm:px-6">{y}</th>
                                {[1, 2, 3, 4].map((q) => {
                                    const entry = type.entries.find((e) => e.year === y && e.quarter === q);
                                    return (
                                        <td key={q} className="px-3 py-3 tabular-nums">
                                            {entry ? (
                                                <span className="flex flex-col gap-1">
                                                    <span>
                                                        <span className="font-semibold text-fg">{formatScore(entry.score)}</span> <span className="text-muted">({formatPercent(entry.percent)})</span>
                                                    </span>
                                                    <span className={cn('w-fit rounded-full px-2 text-[10px] font-semibold ring-1 ring-inset', GRADE_TONE[entry.category.grade])}>{entry.category.label}</span>
                                                </span>
                                            ) : (
                                                <span className="text-muted">–</span>
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function CategoryLegend() {
    const rows = [
        { grade: 'A', ikm: 'Sangat Baik (3,53–4,00)', ipak: 'Sangat Bersih (3,26–4,00)' },
        { grade: 'B', ikm: 'Baik (3,06–3,52)', ipak: 'Bersih (2,51–3,25)' },
        { grade: 'C', ikm: 'Kurang Baik (2,60–3,05)', ipak: 'Kurang Bersih (1,76–2,50)' },
        { grade: 'D', ikm: 'Tidak Baik (1,00–2,59)', ipak: 'Tidak Bersih (1,00–1,75)' },
    ];
    return (
        <details className="card group p-5 sm:p-6">
            <summary className="cursor-pointer list-none font-display text-[15px] font-semibold text-fg">
                Cara membaca nilai <span className="text-[12px] font-normal text-muted">(kategori mutu)</span>
            </summary>
            <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-[13px]">
                    <thead className="text-xs text-muted">
                        <tr>
                            <th className="py-2 pr-3 font-semibold">Mutu</th>
                            <th className="py-2 pr-3 font-semibold">IKM & SPKP</th>
                            <th className="py-2 font-semibold">IPAK</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {rows.map((r) => (
                            <tr key={r.grade}>
                                <td className="py-2 pr-3">
                                    <span className={cn('inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-inset', GRADE_TONE[r.grade])}>{r.grade}</span>
                                </td>
                                <td className="py-2 pr-3 text-fg">{r.ikm}</td>
                                <td className="py-2 text-fg">{r.ipak}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p className="mt-3 text-[12px] text-muted">Nilai skala 1–4 adalah rata-rata tertimbang jawaban responden; persen = nilai ÷ 4 × 100. Dasar: PermenPAN-RB No. 14 Tahun 2017 tentang Pedoman Penyusunan Survei Kepuasan Masyarakat.</p>
            </div>
        </details>
    );
}
