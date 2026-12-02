import { useForm } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import type { FormEvent } from 'react';

import { MenuBadges } from '@/components/admin/content/page-detail-modal';
import { PageFilesPanel } from '@/components/admin/content/page-files-panel';
import type { PageRow } from '@/components/admin/content/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { Switch } from '@/components/ui/switch';
import AdminLayout from '@/layouts/admin-layout';
import type { PageProps } from '@/types';

const SEO_MAX = 255;

interface Props {
    page: PageRow | null;
    maxFiles: number;
}

/** Tambah & ubah halaman: `page === null` berarti tambah. Lampiran dokumen tersedia setelah halaman disimpan. */
export default function PageFormPage({ page, maxFiles }: PageProps<Props>) {
    const isEdit = page !== null;
    const form = useForm({
        judul: page?.title ?? '',
        status: page ? page.status === 1 : true,
        deskripsi_seo: page?.seoDescription ?? '',
        deskripsi: page?.content ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (isEdit) {
            form.put(route('admin.pages.update', page.id), { preserveScroll: true });
        } else {
            form.post(route('admin.pages.store'), { preserveScroll: true });
        }
    };

    const title = isEdit ? 'Ubah halaman' : 'Tambah halaman';

    return (
        <AdminLayout title={title} breadcrumbs={[{ label: 'Halaman', href: route('admin.pages.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}>
            <PageHeader
                title={title}
                description={isEdit ? page.title : 'Setelah disimpan, Anda dapat melampirkan dokumen dan menautkan halaman ini dari menu navigasi.'}
                actions={
                    isEdit &&
                    page.status === 1 && (
                        <Button variant="secondary" href={page.publicUrl} external icon={<ExternalLink className="size-4" />}>
                            Lihat di website
                        </Button>
                    )
                }
            />

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <form id="page-form" onSubmit={submit} className="flex flex-col gap-5" noValidate>
                    <Card>
                        <CardBody className="flex flex-col gap-5">
                            <Field label="Judul" error={form.errors.judul} required>
                                {(field) => <Input {...field} value={form.data.judul} onChange={(e) => form.setData('judul', e.target.value)} maxLength={100} />}
                            </Field>
                            <Field
                                label="Ringkasan SEO"
                                error={form.errors.deskripsi_seo}
                                hint={`Opsional. Tampil di hasil pencarian Google. ${form.data.deskripsi_seo.length}/${SEO_MAX} karakter.`}
                            >
                                {(field) => (
                                    <Textarea
                                        {...field}
                                        rows={3}
                                        maxLength={SEO_MAX}
                                        value={form.data.deskripsi_seo}
                                        onChange={(e) => form.setData('deskripsi_seo', e.target.value)}
                                    />
                                )}
                            </Field>
                            <div className="flex flex-col gap-1.5">
                                <span className="text-[13px] font-medium text-fg">
                                    Isi halaman<span className="ml-0.5 text-danger" aria-hidden>*</span>
                                </span>
                                <RichTextEditor value={form.data.deskripsi} onChange={(html) => form.setData('deskripsi', html)} error={form.errors.deskripsi} minHeight={420} />
                            </div>
                        </CardBody>
                    </Card>
                </form>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Publikasi" />
                        <CardBody className="flex flex-col gap-4">
                            <div className="rounded-control bg-surface-muted p-3.5">
                                <Switch
                                    checked={form.data.status}
                                    onChange={(checked) => form.setData('status', checked)}
                                    label="Terbitkan"
                                    description={form.data.status ? 'Tampil di website setelah disimpan.' : 'Disimpan sebagai draf, tidak tampil di website.'}
                                />
                            </div>
                            {form.errors.status && <p className="text-xs font-medium text-danger">{form.errors.status}</p>}
                            {isEdit && (
                                <div className="flex flex-col gap-1.5">
                                    <span className="text-[13px] font-medium text-fg">Ditautkan dari menu</span>
                                    <MenuBadges menus={page.menus ?? []} empty="Belum ditautkan dari menu navigasi." />
                                </div>
                            )}
                        </CardBody>
                    </Card>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="secondary" href={route('admin.pages.index')}>
                            Batal
                        </Button>
                        <Button type="submit" form="page-form" variant="dark" loading={form.processing}>
                            {isEdit ? 'Simpan perubahan' : 'Simpan halaman'}
                        </Button>
                    </div>

                    {isEdit && <PageFilesPanel pageId={page.id} files={page.files ?? []} maxFiles={maxFiles} />}
                </div>
            </div>
        </AdminLayout>
    );
}
