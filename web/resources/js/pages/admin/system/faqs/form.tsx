import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import type { FaqRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Select, Textarea } from '@/components/ui/input';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime } from '@/lib/format';
import type { Option, PageProps } from '@/types';

interface Props {
    faq: FaqRow | null;
    categoryOptions: Option<string>[];
}

/** Tambah & ubah FAQ: `faq === null` berarti tambah. */
export default function FaqForm({ faq, categoryOptions }: PageProps<Props>) {
    const isEdit = faq !== null;
    const form = useForm({
        pertanyaan: faq?.question ?? '',
        kategori: (faq?.category ?? '') as string,
        jawaban: faq?.answer ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (isEdit) {
            form.put(route('admin.faqs.update', faq.id));
        } else {
            form.post(route('admin.faqs.store'));
        }
    };

    const title = isEdit ? 'Ubah FAQ' : 'Tambah FAQ';

    return (
        <AdminLayout title={title} breadcrumbs={[{ label: 'FAQ', href: route('admin.faqs.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}>
            <PageHeader title={title} description="Tulis pertanyaan dengan bahasa masyarakat dan jawab secara ringkas serta jelas." />

            <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_340px]" noValidate>
                <Card>
                    <CardBody className="flex flex-col gap-5">
                        <Field label="Pertanyaan" error={form.errors.pertanyaan} required>
                            {(field) => (
                                <Textarea
                                    {...field}
                                    rows={2}
                                    maxLength={255}
                                    placeholder="Contoh: Bagaimana cara mendaftarkan gugatan perdata?"
                                    value={form.data.pertanyaan}
                                    onChange={(e) => form.setData('pertanyaan', e.target.value)}
                                />
                            )}
                        </Field>
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[13px] font-medium text-fg">
                                Jawaban<span className="ml-0.5 text-danger" aria-hidden>*</span>
                            </span>
                            <RichTextEditor value={form.data.jawaban} onChange={(html) => form.setData('jawaban', html)} error={form.errors.jawaban} placeholder="Tulis jawaban…" minHeight={320} />
                        </div>
                    </CardBody>
                </Card>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Pengaturan" />
                        <CardBody className="flex flex-col gap-5">
                            <Field label="Kategori" error={form.errors.kategori} required>
                                {(field) => (
                                    <Select
                                        {...field}
                                        options={categoryOptions}
                                        placeholder="Pilih kategori"
                                        value={form.data.kategori}
                                        onChange={(e) => form.setData('kategori', e.target.value)}
                                    />
                                )}
                            </Field>
                            {isEdit && (
                                <p className="text-xs text-muted">
                                    Terakhir diperbarui <span className="font-medium text-fg">{formatDateTime(faq.updatedAt)}</span>
                                </p>
                            )}
                        </CardBody>
                    </Card>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="secondary" href={route('admin.faqs.index')}>
                            Batal
                        </Button>
                        <Button type="submit" variant="dark" loading={form.processing}>
                            {isEdit ? 'Simpan perubahan' : 'Simpan FAQ'}
                        </Button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
