import { router, useForm } from '@inertiajs/react';
import { ChartColumn, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Segmented } from '@/components/ui/segmented';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/cn';
import { formatPercent, formatScore, GRADE_TONE, indexCategory, quarterLabel, toPercent, type IndexEntry, type IndexType } from '@/lib/service-index';
import type { PageProps } from '@/types';

interface TypeMeta {
    key: IndexType;
    label: string;
    short: string;
    description: string;
}

interface Props {
    surveyUrls: Record<IndexType, string>;
    entries: IndexEntry[];
    types: TypeMeta[];
    elements: string[];
}

/** Draf isian modal: angka disimpan sebagai teks agar input kosong tetap bisa diketik. */
interface Draft {
    type: IndexType;
    year: string;
    quarter: string;
    score: string;
    respondents: string;
    male: string;
    female: string;
    elements: string[];
    reportUrl: string;
    followUpUrl: string;
}

const toText = (value: number | null | undefined) => (value === null || value === undefined ? '' : String(value));
const toNumber = (value: string) => (value.trim() === '' ? null : Number(value.replace(',', '.')));

function draftFrom(entry: IndexEntry | null, type: IndexType, count: number): Draft {
    const now = new Date();
    return {
        type: entry?.type ?? type,
        year: String(entry?.year ?? now.getFullYear()),
        quarter: String(entry?.quarter ?? Math.floor(now.getMonth() / 3) + 1),
        score: toText(entry?.score),
        respondents: toText(entry?.respondents),
        male: toText(entry?.male),
        female: toText(entry?.female),
        elements: Array.from({ length: count }, (_, i) => toText(entry?.elements?.[i])),
        reportUrl: entry?.reportUrl ?? '',
        followUpUrl: entry?.followUpUrl ?? '',
    };
}

function entryFrom(draft: Draft): IndexEntry {
    return {
        type: draft.type,
        year: Number(draft.year),
        quarter: Number(draft.quarter),
        score: toNumber(draft.score) ?? 0,
        respondents: toNumber(draft.respondents),
        male: toNumber(draft.male),
        female: toNumber(draft.female),
        elements: draft.type === 'ikm' ? draft.elements.map(toNumber) : [],
        reportUrl: draft.reportUrl.trim() || null,
        followUpUrl: draft.followUpUrl.trim() || null,
    };
}

/** Site Setting › Indeks Pelayanan Publik: nilai IKM/IPAK/SPKP per triwulan yang tampil sebagai grafik di website. */
export default function ServiceIndexEdit({ surveyUrls, entries, types, elements }: PageProps<Props>) {
    const [tab, setTab] = useState<IndexType>('ikm');
    const [editing, setEditing] = useState<{ index: number | null; draft: Draft } | null>(null);
    const [modalErrors, setModalErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<number | null>(null);

    const urlForm = useForm<{ survey_urls: Record<IndexType, string> }>({ survey_urls: surveyUrls });
    const urlErrors = urlForm.errors as Record<string, string | undefined>;

    const rows = useMemo(
        () =>
            entries
                .map((entry, index) => ({ entry, index }))
                .filter(({ entry }) => entry.type === tab)
                .sort((a, b) => b.entry.year - a.entry.year || b.entry.quarter - a.entry.quarter),
        [entries, tab],
    );
    const meta = types.find((t) => t.key === tab) ?? types[0];

    /** Simpan seluruh daftar (tautan survei tersimpan ikut nilai terakhir yang disimpan). */
    const persist = (next: IndexEntry[], options: { onSuccess?: () => void; errorIndex?: number | null } = {}) => {
        setSaving(true);
        router.put(
            route('admin.service-index.update'),
            { survey_urls: surveyUrls, entries: next } as never,
            {
                preserveScroll: true,
                onSuccess: () => options.onSuccess?.(),
                onError: (errors) => {
                    const prefix = `entries.${options.errorIndex ?? -1}.`;
                    const mapped: Record<string, string> = {};
                    for (const [key, message] of Object.entries(errors)) {
                        if (key.startsWith(prefix)) mapped[key.slice(prefix.length)] = message;
                    }
                    setModalErrors(Object.keys(mapped).length > 0 ? mapped : { form: Object.values(errors)[0] ?? 'Data tidak valid.' });
                },
                onFinish: () => setSaving(false),
            },
        );
    };

    const openModal = (index: number | null) => {
        setModalErrors({});
        setEditing({ index, draft: draftFrom(index === null ? null : entries[index], tab, elements.length) });
    };

    const saveDraft = (event: FormEvent) => {
        event.preventDefault();
        if (!editing) return;
        const entry = entryFrom(editing.draft);
        const next = editing.index === null ? [...entries, entry] : entries.map((e, i) => (i === editing.index ? entry : e));
        persist(next, { errorIndex: editing.index ?? entries.length, onSuccess: () => setEditing(null) });
    };

    const submitUrls = (event: FormEvent) => {
        event.preventDefault();
        urlForm.transform((data) => ({ ...data, entries }));
        urlForm.put(route('admin.service-index.update'), { preserveScroll: true, onSuccess: () => urlForm.setDefaults() });
    };

    const draft = editing?.draft;
    const setDraft = (patch: Partial<Draft>) => setEditing((current) => (current ? { ...current, draft: { ...current.draft, ...patch } } : current));
    const draftScore = draft ? toNumber(draft.score) : null;
    const years = Array.from({ length: new Date().getFullYear() - 2017 + 2 }, (_, i) => new Date().getFullYear() + 1 - i);

    return (
        <AdminLayout title="Indeks Pelayanan Publik" breadcrumbs={[{ label: 'Indeks Pelayanan Publik' }]}>
            <PageHeader
                title="Indeks Pelayanan Publik"
                description="Nilai survei IKM, IPAK, dan SPKP per triwulan. Tampil sebagai grafik di widget beranda dan halaman Indeks Pelayanan Publik."
                actions={
                    <Button href="/indeks-pelayanan-publik" target="_blank" variant="secondary" icon={<ExternalLink className="size-4" />}>
                        Lihat di website
                    </Button>
                }
            />

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <Card>
                    <CardHeader
                        title="Nilai per triwulan"
                        description="Nilai skala 1–4 dari laporan survei. Persen & kategori mutu dihitung otomatis."
                        actions={
                            <Button variant="dark" onClick={() => openModal(null)} icon={<Plus className="size-4" />}>
                                Tambah data
                            </Button>
                        }
                    />
                    <CardBody className="flex flex-col gap-4">
                        <Segmented
                            label="Jenis indeks"
                            value={tab}
                            onChange={setTab}
                            items={types.map((t) => ({ value: t.key, label: t.short, count: entries.filter((e) => e.type === t.key).length }))}
                        />
                        <p className="text-[13px] text-muted">
                            <span className="font-semibold text-fg">{meta.label}.</span> {meta.description}
                        </p>
                        {rows.length === 0 ? (
                            <EmptyState icon={<ChartColumn />} title={`Belum ada data ${meta.short}`} description="Tambahkan nilai dari laporan survei triwulan." />
                        ) : (
                            <div className="overflow-x-auto rounded-2xl ring-1 ring-line ring-inset">
                                <table className="w-full min-w-[560px] text-left text-[13px]">
                                    <thead className="bg-surface-muted text-xs text-muted">
                                        <tr>
                                            <th className="px-4 py-3 font-semibold">Periode</th>
                                            <th className="px-4 py-3 font-semibold">Nilai</th>
                                            <th className="px-4 py-3 font-semibold">Mutu</th>
                                            <th className="px-4 py-3 font-semibold">Responden</th>
                                            <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-line">
                                        {rows.map(({ entry, index }) => {
                                            const category = indexCategory(entry.type, entry.score);
                                            return (
                                                <tr key={`${entry.year}-${entry.quarter}`}>
                                                    <td className="px-4 py-3 font-semibold text-fg">
                                                        {quarterLabel(entry.quarter)} {entry.year}
                                                    </td>
                                                    <td className="px-4 py-3 tabular-nums">
                                                        <span className="font-semibold text-fg">{formatScore(entry.score)}</span>{' '}
                                                        <span className="text-muted">/ {formatPercent(toPercent(entry.score))}</span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset', GRADE_TONE[category.grade])}>
                                                            {category.grade} · {category.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-muted tabular-nums">{entry.respondents ?? '–'}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex justify-end gap-1.5">
                                                            <Button size="sm" variant="secondary" onClick={() => openModal(index)} icon={<Pencil className="size-3.5" />}>
                                                                Ubah
                                                            </Button>
                                                            <Button size="sm" variant="secondary" aria-label={`Hapus ${quarterLabel(entry.quarter)} ${entry.year}`} onClick={() => setDeleting(index)} icon={<Trash2 className="size-3.5" />} />
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardBody>
                </Card>

                <Card className="self-start">
                    <CardHeader title="Tautan survei" description="Tombol “Isi Survei” di website. Kosongkan bila tidak ada." />
                    <CardBody>
                        <form onSubmit={submitUrls} className="flex flex-col gap-4" noValidate>
                            {types.map((t) => (
                                <Field key={t.key} label={`Survei ${t.short}`} error={urlErrors[`survey_urls.${t.key}`]}>
                                    {(field) => (
                                        <Input
                                            {...field}
                                            type="url"
                                            placeholder="https://..."
                                            value={urlForm.data.survey_urls[t.key] ?? ''}
                                            onChange={(e) => urlForm.setData('survey_urls', { ...urlForm.data.survey_urls, [t.key]: e.target.value })}
                                        />
                                    )}
                                </Field>
                            ))}
                            <Button type="submit" variant="dark" loading={urlForm.processing} disabled={!urlForm.isDirty}>
                                Simpan tautan
                            </Button>
                        </form>
                    </CardBody>
                </Card>
            </div>

            <Modal
                open={editing !== null}
                onClose={() => !saving && setEditing(null)}
                size="lg"
                title={editing?.index === null ? 'Tambah data indeks' : 'Ubah data indeks'}
                description="Isi sesuai laporan survei triwulan. Nilai memakai skala 1–4 (mis. 3,95)."
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setEditing(null)} disabled={saving}>
                            Batal
                        </Button>
                        <Button type="submit" form="service-index-entry" variant="dark" loading={saving}>
                            Simpan data
                        </Button>
                    </>
                }
            >
                {draft && (
                    <form id="service-index-entry" onSubmit={saveDraft} className="flex flex-col gap-5" noValidate>
                        {modalErrors.form && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-danger">{modalErrors.form}</p>}
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field label="Jenis indeks" required error={modalErrors.type}>
                                {(field) => <Select {...field} value={draft.type} onChange={(e) => setDraft({ type: e.target.value as IndexType })} options={types.map((t) => ({ value: t.key, label: `${t.short} — ${t.label}` }))} />}
                            </Field>
                            <Field label="Tahun" required error={modalErrors.year}>
                                {(field) => <Select {...field} value={draft.year} onChange={(e) => setDraft({ year: e.target.value })} options={years.map((y) => ({ value: String(y), label: String(y) }))} />}
                            </Field>
                            <Field label="Triwulan" required error={modalErrors.quarter}>
                                {(field) => <Select {...field} value={draft.quarter} onChange={(e) => setDraft({ quarter: e.target.value })} options={[1, 2, 3, 4].map((q) => ({ value: String(q), label: `${quarterLabel(q)} (${['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Okt–Des'][q - 1]})` }))} />}
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-4">
                            <Field
                                label="Nilai indeks"
                                required
                                error={modalErrors.score}
                                hint={draftScore !== null && draftScore >= 1 && draftScore <= 4 ? `${formatPercent(toPercent(draftScore))} · ${indexCategory(draft.type, draftScore).label}` : 'Skala 1–4'}
                            >
                                {(field) => <Input {...field} inputMode="decimal" placeholder="3.95" value={draft.score} onChange={(e) => setDraft({ score: e.target.value })} />}
                            </Field>
                            <Field label="Responden" error={modalErrors.respondents}>
                                {(field) => <Input {...field} type="number" min={0} value={draft.respondents} onChange={(e) => setDraft({ respondents: e.target.value })} />}
                            </Field>
                            <Field label="Laki-laki" error={modalErrors.male}>
                                {(field) => <Input {...field} type="number" min={0} value={draft.male} onChange={(e) => setDraft({ male: e.target.value })} />}
                            </Field>
                            <Field label="Perempuan" error={modalErrors.female}>
                                {(field) => <Input {...field} type="number" min={0} value={draft.female} onChange={(e) => setDraft({ female: e.target.value })} />}
                            </Field>
                        </div>
                        {draft.type === 'ikm' && (
                            <fieldset className="rounded-2xl p-4 ring-1 ring-line ring-inset">
                                <legend className="px-1 text-[13px] font-semibold text-fg">Nilai 9 unsur pelayanan (opsional)</legend>
                                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                                    {elements.map((label, i) => (
                                        <Field key={label} label={`U${i + 1}. ${label}`} error={modalErrors[`elements.${i}`]}>
                                            {(field) => (
                                                <Input
                                                    {...field}
                                                    inputMode="decimal"
                                                    placeholder="3.90"
                                                    value={draft.elements[i] ?? ''}
                                                    onChange={(e) => setDraft({ elements: draft.elements.map((v, j) => (j === i ? e.target.value : v)) })}
                                                />
                                            )}
                                        </Field>
                                    ))}
                                </div>
                            </fieldset>
                        )}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Tautan laporan (PDF/Drive)" error={modalErrors.reportUrl}>
                                {(field) => <Input {...field} type="url" placeholder="https://..." value={draft.reportUrl} onChange={(e) => setDraft({ reportUrl: e.target.value })} />}
                            </Field>
                            <Field label="Tautan laporan tindak lanjut / monev" error={modalErrors.followUpUrl}>
                                {(field) => <Input {...field} type="url" placeholder="https://..." value={draft.followUpUrl} onChange={(e) => setDraft({ followUpUrl: e.target.value })} />}
                            </Field>
                        </div>
                    </form>
                )}
            </Modal>

            <ConfirmDialog
                open={deleting !== null}
                onClose={() => setDeleting(null)}
                processing={saving}
                title="Hapus data indeks?"
                description={deleting !== null && entries[deleting] ? `${types.find((t) => t.key === entries[deleting].type)?.short} ${quarterLabel(entries[deleting].quarter)} ${entries[deleting].year} akan dihapus dari website.` : undefined}
                confirmLabel="Hapus"
                onConfirm={() => deleting !== null && persist(entries.filter((_, i) => i !== deleting), { onSuccess: () => setDeleting(null) })}
            />
        </AdminLayout>
    );
}
