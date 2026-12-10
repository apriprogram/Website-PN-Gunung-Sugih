import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { FileInput } from '@/components/ui/file-input';
import { DatePicker } from '@/components/ui/date-picker';
import { Input, Select } from '@/components/ui/input';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { Switch } from '@/components/ui/switch';
import type { Option } from '@/types';

import { DATE_MAX, DATE_MIN, todayInput } from './dates';
import type { AnnouncementRow, PostRow } from './types';

interface FileConfig {
    /** Nama field yang dikirim ke server (`image` untuk berita, `attachment` untuk pengumuman). */
    field: 'image' | 'attachment';
    title: string;
    description: string;
    accept: string;
    hint: string;
    image: boolean;
    /** Batas ukuran (MB), sama dengan aturan `max` di Form Request. Dicek di browser sebelum diunggah. */
    maxMb: number;
}

interface Props {
    record: PostRow | AnnouncementRow | null;
    categoryOptions: Option<number>[];
    /** Kategori awal saat tambah ('' = wajib dipilih). */
    defaultCategory: number | '';
    storeUrl: string;
    updateUrl: (id: number) => string;
    cancelUrl: string;
    title: string;
    description?: ReactNode;
    file: FileConfig;
    submitLabel: string;
}

/**
 * Form tambah/ubah `tb_post` bersama untuk berita/artikel dan pengumuman.
 * Dikirim sebagai multipart (`forceFormData`); ubah memakai POST + `_method: 'put'`.
 */
export function PostForm({ record, categoryOptions, defaultCategory, storeUrl, updateUrl, cancelUrl, file, submitLabel, title, description }: Props) {
    const isEdit = record !== null;
    const form = useForm({
        title: record?.title ?? '',
        kategori: (record?.category ?? defaultCategory) as number | '',
        date_post: record?.datePostDate ?? todayInput(),
        status: record ? record.status === 1 : true,
        deskripsi_seo: record?.seoDescription ?? '',
        deskripsi: record?.content ?? '',
        file: null as File | null,
    });
    const errors = form.errors as Partial<Record<string, string>>;
    const categoryKnown = categoryOptions.some((option) => option.value === form.data.kategori);

    const currentFile = record ? currentFileOf(record, file.field) : null;
    // Galat berkas bisa datang dari Form Request (`image`/`attachment`), MediaStorage (`file`), atau cek ukuran di browser.
    const fileError = errors[file.field] ?? errors.file;

    const pickFile = (value: File | null) => {
        if (value && value.size > file.maxMb * 1024 * 1024) {
            form.setError('file', `Ukuran berkas ${(value.size / 1024 / 1024).toFixed(1)} MB melebihi batas ${file.maxMb} MB.`);
            return;
        }
        form.clearErrors('file');
        form.setData('file', value);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform(({ file: upload, ...data }) => ({
            ...data,
            [file.field]: upload,
            ...(isEdit ? { _method: 'put' } : {}),
        }));
        form.post(isEdit ? updateUrl(record.id) : storeUrl, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <>
            <PageHeader
                title={title}
                description={description}
                actions={
                    <>
                        <Button variant="secondary" href={cancelUrl}>
                            Batal
                        </Button>
                        <Button type="submit" form="post-form" variant="dark" loading={form.processing}>
                            {isEdit ? 'Simpan perubahan' : submitLabel}
                        </Button>
                    </>
                }
            />
            <form id="post-form" onSubmit={submit} className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]" noValidate>
                <Card>
                    <CardBody className="flex flex-col gap-5">
                        <Field label="Judul" error={errors.title} required>
                            {(field) => <Input {...field} value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} maxLength={200} />}
                        </Field>
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[13px] font-medium text-fg">
                                Isi
                                <span className="ml-0.5 text-danger" aria-hidden>
                                    *
                                </span>
                            </span>
                            <RichTextEditor value={form.data.deskripsi} onChange={(html) => form.setData('deskripsi', html)} error={errors.deskripsi} fillViewport />
                        </div>
                    </CardBody>
                </Card>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Publikasi" />
                        <CardBody className="flex flex-col gap-5">
                            <Field
                                label="Kategori"
                                error={errors.kategori}
                                required
                                hint={isEdit && !categoryKnown ? 'Data lama tanpa kategori — pilih kategori yang sesuai.' : undefined}
                            >
                                {(field) => (
                                    <Select
                                        {...field}
                                        options={categoryOptions}
                                        placeholder={categoryKnown ? undefined : 'Pilih kategori'}
                                        value={form.data.kategori}
                                        onChange={(e) => form.setData('kategori', e.target.value === '' ? '' : Number(e.target.value))}
                                    />
                                )}
                            </Field>
                            <Field label="Tanggal tayang" error={errors.date_post} required>
                                {(field) => (
                                    <DatePicker
                                        {...field}
                                        clearable={false}
                                        min={DATE_MIN}
                                        max={DATE_MAX}
                                        value={form.data.date_post}
                                        onChange={(e) => form.setData('date_post', e.target.value)}
                                    />
                                )}
                            </Field>
                            <div className="rounded-control bg-surface-muted p-3.5">
                                <Switch
                                    checked={form.data.status}
                                    onChange={(checked) => form.setData('status', checked)}
                                    label="Terbitkan"
                                    description={form.data.status ? 'Tampil di website setelah disimpan.' : 'Disimpan sebagai draf, tidak tampil di website.'}
                                />
                            </div>
                            {errors.status && <p className="text-xs font-medium text-danger">{errors.status}</p>}
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader title={file.title} description={file.description} />
                        <CardBody>
                            <FileInput
                                value={form.data.file}
                                onChange={pickFile}
                                currentUrl={currentFile?.url}
                                currentName={currentFile?.name}
                                accept={file.accept}
                                image={file.image}
                                hint={file.hint}
                                error={fileError}
                            />
                        </CardBody>
                    </Card>
                </div>
            </form>
        </>
    );
}

function currentFileOf(record: PostRow | AnnouncementRow, field: FileConfig['field']): { url: string | null; name: string | null } | null {
    if (field === 'attachment' && 'attachmentUrl' in record) {
        return record.attachmentUrl ? { url: record.attachmentUrl, name: record.attachment } : null;
    }
    return record.imageUrl ? { url: record.imageUrl, name: record.image } : null;
}
