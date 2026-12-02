import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { DatePicker } from '@/components/ui/date-picker';
import { Input, Select, Textarea } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { toDateInput } from '@/lib/format';
import type { Option, PageProps } from '@/types';

import type { VideoRow } from './index';

interface Props {
    video: VideoRow | null;
    statusOptions: Option<string>[];
}

/** Satu komponen untuk tambah & ubah: `video === null` berarti tambah. */
export default function VideoForm({ video, statusOptions }: PageProps<Props>) {
    const isEdit = video !== null;
    const form = useForm({
        title: video?.title ?? '',
        source: video?.youtubeId ?? '',
        content: video?.content ?? '',
        status: video?.status ?? 'Show',
        date: toDateInput(video?.date ?? new Date()),
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (isEdit) {
            form.put(route('admin.videos.update', video.id));
        } else {
            form.post(route('admin.videos.store'));
        }
    };

    const previewId = /^[A-Za-z0-9_-]{6,20}$/.test(form.data.source) ? form.data.source : extractId(form.data.source);

    return (
        <AdminLayout
            title={isEdit ? 'Ubah video' : 'Tambah video'}
            breadcrumbs={[{ label: 'Video', href: route('admin.videos.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}
        >
            <PageHeader title={isEdit ? 'Ubah video' : 'Tambah video'} description="Tempel tautan YouTube atau ID video. Sistem menyimpan ID-nya saja." />

            <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_380px]" noValidate>
                <Card>
                    <CardBody className="flex flex-col gap-5">
                        <Field label="Judul" error={form.errors.title} required>
                            {(field) => <Input {...field} value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} maxLength={255} />}
                        </Field>
                        <Field label="Tautan atau ID YouTube" error={form.errors.source} hint="Contoh: https://www.youtube.com/watch?v=EDwfpXMFNjg" required>
                            {(field) => <Input {...field} value={form.data.source} onChange={(e) => form.setData('source', e.target.value)} inputMode="url" />}
                        </Field>
                        <Field label="Deskripsi" error={form.errors.content}>
                            {(field) => <Textarea {...field} rows={5} value={form.data.content} onChange={(e) => form.setData('content', e.target.value)} />}
                        </Field>
                    </CardBody>
                </Card>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardBody className="flex flex-col gap-5">
                            <Field label="Status" error={form.errors.status} required>
                                {(field) => <Select {...field} options={statusOptions} value={form.data.status} onChange={(e) => form.setData('status', e.target.value as 'Show' | 'Hide')} />}
                            </Field>
                            <Field label="Tanggal" error={form.errors.date}>
                                {(field) => <DatePicker {...field} value={form.data.date} onChange={(e) => form.setData('date', e.target.value)} />}
                            </Field>
                            {previewId && (
                                <img src={`https://img.youtube.com/vi/${previewId}/hqdefault.jpg`} alt="Pratinjau video" className="aspect-video w-full rounded-2xl object-cover ring-1 ring-line" />
                            )}
                        </CardBody>
                    </Card>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="secondary" href={route('admin.videos.index')}>
                            Batal
                        </Button>
                        <Button type="submit" variant="dark" loading={form.processing}>
                            {isEdit ? 'Simpan perubahan' : 'Simpan video'}
                        </Button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}

function extractId(value: string): string | null {
    const match = value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,20})/);
    return match?.[1] ?? null;
}
