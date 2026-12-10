import { useForm } from '@inertiajs/react';
import { Clock, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import type { PageProps } from '@/types';

interface Row {
    day: string;
    start: string;
    end: string;
}

interface Props {
    rows: Row[];
}

const MAX_ROWS = 7;
const toDisplay = (value: string) => value.replace(':', '.');

/** Jam pelayanan yang tampil di header, widget "Jam Kerja", dan bagian Hubungi Kami. */
export default function WorkHoursEdit({ rows }: PageProps<Props>) {
    const form = useForm<{ rows: Row[] }>({ rows: rows.length > 0 ? rows : [{ day: '', start: '08:00', end: '16:00' }] });
    const errors = form.errors as Record<string, string | undefined>;

    const update = (index: number, key: keyof Row, value: string) =>
        form.setData(
            'rows',
            form.data.rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
        );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(route('admin.work-hours.update'), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <AdminLayout title="Jam Pelayanan" breadcrumbs={[{ label: 'Jam Pelayanan' }]}>
            <PageHeader
                title="Jam Pelayanan"
                description="Jam kerja pengadilan & PTSP yang tampil di bagian atas website, widget Jam Kerja, dan Hubungi Kami."
                actions={
                    <>
                        <Button variant="secondary" onClick={() => form.reset()} disabled={!form.isDirty || form.processing}>
                            Batalkan perubahan
                        </Button>
                        <Button type="submit" form="work-hours-form" variant="dark" loading={form.processing}>
                            Simpan jam pelayanan
                        </Button>
                    </>
                }
            />

            <form id="work-hours-form" onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_360px]" noValidate>
                <Card>
                    <CardHeader title="Daftar jam" description="Baris pertama juga tampil di strip atas website. Waktu dalam WIB." />
                    <CardBody className="flex flex-col gap-4">
                        {errors.rows && <p className="text-xs font-medium text-danger">{errors.rows}</p>}
                        {form.data.rows.map((row, index) => (
                            <div key={index} className="grid gap-3 rounded-2xl p-4 ring-1 ring-line ring-inset sm:grid-cols-[minmax(0,1fr)_130px_130px_auto] sm:items-end">
                                <Field label="Hari" error={errors[`rows.${index}.day`]}>
                                    {(field) => <Input {...field} maxLength={40} placeholder="Senin - Kamis" value={row.day} onChange={(e) => update(index, 'day', e.target.value)} />}
                                </Field>
                                <Field label="Jam mulai" error={errors[`rows.${index}.start`]}>
                                    {(field) => <Input {...field} type="time" value={row.start} onChange={(e) => update(index, 'start', e.target.value)} />}
                                </Field>
                                <Field label="Jam selesai" error={errors[`rows.${index}.end`]}>
                                    {(field) => <Input {...field} type="time" value={row.end} onChange={(e) => update(index, 'end', e.target.value)} />}
                                </Field>
                                <Button
                                    variant="secondary"
                                    aria-label={`Hapus baris ${index + 1}`}
                                    disabled={form.data.rows.length <= 1}
                                    onClick={() => form.setData('rows', form.data.rows.filter((_, i) => i !== index))}
                                    icon={<Trash2 className="size-4" />}
                                >
                                    <span className="sm:sr-only">Hapus</span>
                                </Button>
                            </div>
                        ))}
                        <Button
                            variant="secondary"
                            className="self-start"
                            disabled={form.data.rows.length >= MAX_ROWS}
                            onClick={() => form.setData('rows', [...form.data.rows, { day: '', start: '08:00', end: '16:00' }])}
                            icon={<Plus className="size-4" />}
                        >
                            Tambah baris
                        </Button>
                    </CardBody>
                </Card>

                <Card className="self-start">
                    <CardHeader title="Pratinjau" description="Tampilan widget di website." />
                    <CardBody>
                        <div className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-fg">
                            <Clock className="size-4 text-primary" aria-hidden /> Jam Kerja Pengadilan & PTSP
                        </div>
                        <dl className="divide-y divide-line">
                            {form.data.rows.map((row, index) => (
                                <div key={index} className="flex items-center justify-between gap-3 py-2.5">
                                    <dt className="text-[13px] text-muted">{row.day || 'Hari'}</dt>
                                    <dd className="text-sm font-semibold text-fg tabular-nums">
                                        {toDisplay(row.start || '--:--')} - {toDisplay(row.end || '--:--')}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </CardBody>
                </Card>
            </form>
        </AdminLayout>
    );
}
