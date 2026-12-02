import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import type { IntegrityZoneRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import AdminLayout from '@/layouts/admin-layout';
import type { PageProps } from '@/types';

interface Props {
    zone: IntegrityZoneRow;
}

/** Ubah satu area Zona Integritas (tanpa tambah/hapus). */
export default function IntegrityZoneForm({ zone }: PageProps<Props>) {
    const form = useForm({
        nama_kategori: zone.name ?? '',
        deskripsi: zone.description ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(route('admin.integrity-zones.update', zone.id));
    };

    return (
        <AdminLayout title={`Ubah ${zone.name}`} breadcrumbs={[{ label: 'Zona Integritas', href: route('admin.integrity-zones.index') }, { label: 'Ubah' }]}>
            <PageHeader title={`Ubah ${zone.name}`} description="Deskripsi boleh berisi teks, tautan dokumen (mis. Google Drive), tabel, atau gambar." />

            <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
                <Card>
                    <CardBody className="flex flex-col gap-5">
                        <Field label="Nama area" error={form.errors.nama_kategori} required className="max-w-xl">
                            {(field) => <Input {...field} maxLength={255} value={form.data.nama_kategori} onChange={(e) => form.setData('nama_kategori', e.target.value)} />}
                        </Field>
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[13px] font-medium text-fg">Deskripsi</span>
                            <RichTextEditor value={form.data.deskripsi} onChange={(html) => form.setData('deskripsi', html)} error={form.errors.deskripsi} minHeight={380} />
                        </div>
                    </CardBody>
                </Card>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button variant="secondary" href={route('admin.integrity-zones.index')}>
                        Batal
                    </Button>
                    <Button type="submit" variant="dark" loading={form.processing}>
                        Simpan perubahan
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
