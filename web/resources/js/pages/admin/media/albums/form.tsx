import { useForm } from '@inertiajs/react';
import { ImagePlus } from 'lucide-react';
import type { FormEvent } from 'react';

import { GalleryManager } from '@/components/admin/media/gallery-manager';
import type { AlbumRow, GalleryItemRow } from '@/components/admin/media/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import AdminLayout from '@/layouts/admin-layout';
import type { Option, PageProps } from '@/types';

interface Props {
    album: AlbumRow | null;
    items: GalleryItemRow[];
    positionOptions: Option<string>[];
    effectOptions: Option<string>[];
}

/** Tambah album (`album === null`) atau ubah album beserta pengelola fotonya. */
export default function AlbumForm({ album, items, positionOptions, effectOptions }: PageProps<Props>) {
    const isEdit = album !== null;
    const form = useForm({
        nama: album?.name ?? '',
        status: album?.visible ?? true,
        position: album?.position ?? '0',
        effect: album?.effect ?? '0',
        sort: album?.sort != null ? String(album.sort) : '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (isEdit) {
            form.put(route('admin.albums.update', album.id), { preserveScroll: true });
        } else {
            // Berhasil → halaman ubah (komponen yang sama) harus dimuat ulang dengan data server.
            form.post(route('admin.albums.store'), { preserveState: 'errors' });
        }
    };

    const title = isEdit ? 'Ubah album' : 'Tambah album';

    return (
        <AdminLayout title={title} breadcrumbs={[{ label: 'Galeri Foto', href: route('admin.albums.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}>
            <PageHeader
                title={title}
                description={isEdit ? 'Atur informasi album dan kelola foto di dalamnya.' : 'Simpan album terlebih dahulu, lalu unggah foto pada langkah berikutnya.'}
            />

            <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
                <form onSubmit={submit} className="flex flex-col gap-5 xl:col-start-2 xl:row-start-1" noValidate>
                    <Card>
                        <CardHeader title="Informasi album" />
                        <CardBody className="flex flex-col gap-5">
                            <Field label="Nama album" error={form.errors.nama} required>
                                {(field) => <Input {...field} value={form.data.nama} onChange={(e) => form.setData('nama', e.target.value)} maxLength={255} />}
                            </Field>
                            <Switch
                                label="Tampilkan di website"
                                description={form.data.status ? 'Album terlihat oleh pengunjung.' : 'Album disembunyikan dari pengunjung.'}
                                checked={form.data.status}
                                onChange={(checked) => form.setData('status', checked)}
                            />
                            <Field label="Posisi tampil" error={form.errors.position} hint="Galeri biasa tampil di halaman Galeri; posisi lain menaruh album di beranda, sidebar, popup, atau survei.">
                                {(field) => <Select {...field} options={positionOptions} value={form.data.position} onChange={(e) => form.setData('position', e.target.value)} />}
                            </Field>
                            <Field label="Efek tampilan" error={form.errors.effect}>
                                {(field) => <Select {...field} options={effectOptions} value={form.data.effect} onChange={(e) => form.setData('effect', e.target.value)} />}
                            </Field>
                            <Field label="Urutan" error={form.errors.sort} hint="Angka kecil tampil lebih dulu (0–127).">
                                {(field) => (
                                    <Input {...field} type="number" min={0} max={127} inputMode="numeric" value={form.data.sort} onChange={(e) => form.setData('sort', e.target.value)} />
                                )}
                            </Field>
                            {form.errors.status && (
                                <p className="text-xs font-medium text-danger" role="alert">
                                    {form.errors.status}
                                </p>
                            )}
                        </CardBody>
                    </Card>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="secondary" href={route('admin.albums.index')}>
                            {isEdit ? 'Kembali' : 'Batal'}
                        </Button>
                        <Button type="submit" variant="dark" loading={form.processing}>
                            {isEdit ? 'Simpan perubahan' : 'Simpan & lanjut unggah foto'}
                        </Button>
                    </div>
                </form>

                <div className="min-w-0 xl:col-start-1 xl:row-start-1">
                    {isEdit ? (
                        <GalleryManager albumId={album.id} items={items} />
                    ) : (
                        <Card>
                            <EmptyState
                                icon={<ImagePlus />}
                                title="Foto diunggah setelah album disimpan"
                                description="Setelah menekan “Simpan & lanjut unggah foto”, Anda langsung diarahkan ke halaman pengelolaan foto album ini."
                            />
                        </Card>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
