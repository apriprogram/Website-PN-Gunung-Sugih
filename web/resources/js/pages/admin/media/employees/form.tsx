import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import type { EmployeeRow } from '@/components/admin/media/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { FileInput } from '@/components/ui/file-input';
import { Input, Select } from '@/components/ui/input';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import AdminLayout from '@/layouts/admin-layout';
import type { Option, PageProps } from '@/types';

interface Props {
    employee: EmployeeRow | null;
    defaultCategoryId: number | null;
    categoryOptions: Option<number>[];
    roleModelOptions: Option<number>[];
}

interface EmployeeFormData {
    nama: string;
    nip: string;
    gol: string;
    jabatan: string;
    kategori_pegawai: string;
    rolemodel: string;
    sort: string;
    deskripsi: string;
    visimisi: string;
    photo: File | null;
    _method?: 'put';
}

/** Satu komponen untuk tambah & ubah pegawai: `employee === null` berarti tambah. */
export default function EmployeeForm({ employee, defaultCategoryId, categoryOptions, roleModelOptions }: PageProps<Props>) {
    const isEdit = employee !== null;
    const form = useForm<EmployeeFormData>({
        nama: employee?.name ?? '',
        nip: employee?.nip ?? '',
        gol: employee?.grade ?? '',
        jabatan: employee?.position ?? '',
        kategori_pegawai: String(employee?.categoryId ?? defaultCategoryId ?? ''),
        rolemodel: String(employee?.roleModel ?? 0),
        sort: employee?.sort === null || employee?.sort === undefined ? '' : String(employee.sort),
        deskripsi: employee?.description ?? '',
        visimisi: employee?.visionMission ?? '',
        photo: null,
        // PHP tidak membaca multipart pada PUT: kirim POST + _method.
        ...(isEdit ? { _method: 'put' as const } : {}),
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(isEdit ? route('admin.employees.update', employee.id) : route('admin.employees.store'), { forceFormData: true });
    };

    const title = isEdit ? 'Ubah pegawai' : 'Tambah pegawai';

    return (
        <AdminLayout title={title} breadcrumbs={[{ label: 'Pegawai', href: route('admin.employees.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}>
            <PageHeader title={title} description="Data ini tampil pada halaman profil hakim dan pegawai di website." />

            <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_380px]" noValidate>
                <div className="flex min-w-0 flex-col gap-5">
                    <Card>
                        <CardHeader title="Identitas" />
                        <CardBody className="grid gap-5 sm:grid-cols-2">
                            <Field label="Nama lengkap & gelar" error={form.errors.nama} required className="sm:col-span-2">
                                {(field) => <Input {...field} value={form.data.nama} onChange={(e) => form.setData('nama', e.target.value)} maxLength={255} autoComplete="off" />}
                            </Field>
                            <Field label="NIP" error={form.errors.nip} hint="Isi “-” bila tidak ada.">
                                {(field) => <Input {...field} value={form.data.nip} onChange={(e) => form.setData('nip', e.target.value)} maxLength={50} inputMode="numeric" />}
                            </Field>
                            <Field label="Pangkat / golongan" error={form.errors.gol} hint="Contoh: Penata (III/c)">
                                {(field) => <Input {...field} value={form.data.gol} onChange={(e) => form.setData('gol', e.target.value)} maxLength={50} />}
                            </Field>
                            <Field label="Jabatan" error={form.errors.jabatan} className="sm:col-span-2">
                                {(field) => <Input {...field} value={form.data.jabatan} onChange={(e) => form.setData('jabatan', e.target.value)} maxLength={255} />}
                            </Field>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader title="Deskripsi" description="Riwayat jabatan atau profil singkat." />
                        <CardBody>
                            <RichTextEditor value={form.data.deskripsi} onChange={(html) => form.setData('deskripsi', html)} error={form.errors.deskripsi} minHeight={240} placeholder="Tulis riwayat jabatan…" />
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader title="Visi & misi" description="Opsional, umumnya diisi untuk pimpinan dan role model." />
                        <CardBody>
                            <RichTextEditor value={form.data.visimisi} onChange={(html) => form.setData('visimisi', html)} error={form.errors.visimisi} minHeight={200} placeholder="Tulis visi dan misi…" />
                        </CardBody>
                    </Card>
                </div>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardBody className="flex flex-col gap-5">
                            <FileInput
                                label="Foto"
                                image
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                value={form.data.photo}
                                onChange={(file) => form.setData('photo', file)}
                                currentUrl={employee?.photoUrl}
                                hint="JPG, PNG, atau WEBP · maks. 4 MB · rasio potret 3:4"
                                // `file` = penolakan MediaStorage (jenis file tidak diizinkan).
                                error={form.errors.photo ?? (form.errors as Record<string, string | undefined>).file}
                            />
                            <Field label="Kategori" error={form.errors.kategori_pegawai}>
                                {(field) => (
                                    <Select
                                        {...field}
                                        placeholder="Tanpa kategori"
                                        options={categoryOptions}
                                        value={form.data.kategori_pegawai}
                                        onChange={(e) => form.setData('kategori_pegawai', e.target.value)}
                                    />
                                )}
                            </Field>
                            <Field label="Role model" error={form.errors.rolemodel} required>
                                {(field) => <Select {...field} options={roleModelOptions} value={form.data.rolemodel} onChange={(e) => form.setData('rolemodel', e.target.value)} />}
                            </Field>
                            <Field label="Urutan" error={form.errors.sort} hint="Kosongkan untuk menaruh di urutan terakhir kategori. Bisa diatur ulang lewat “Atur urutan”.">
                                {(field) => (
                                    <Input
                                        {...field}
                                        type="number"
                                        min={0}
                                        max={127}
                                        inputMode="numeric"
                                        value={form.data.sort}
                                        onChange={(e) => form.setData('sort', e.target.value)}
                                    />
                                )}
                            </Field>
                        </CardBody>
                    </Card>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="secondary" href={route('admin.employees.index')}>
                            Batal
                        </Button>
                        <Button type="submit" variant="dark" loading={form.processing}>
                            {isEdit ? 'Simpan perubahan' : 'Simpan pegawai'}
                        </Button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
