import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect, useMemo } from 'react';

import { MediaImage } from '@/components/admin/media/media-image';
import { htmlToPlainText } from '@/components/admin/media/plain-text';
import type { SlideRow } from '@/components/admin/media/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { FileInput } from '@/components/ui/file-input';
import { Input, Textarea } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import type { PageProps } from '@/types';

interface Props {
    slide: SlideRow | null;
    /** Urutan saran untuk slide baru. */
    nextSort: number | null;
}

interface SlideFormData {
    judul: string;
    desc: string;
    button: string;
    sort: string;
    image: File | null;
    _method?: 'put';
}

/** Satu komponen untuk tambah & ubah slide: `slide === null` berarti tambah (gambar wajib). */
export default function SlideForm({ slide, nextSort }: PageProps<Props>) {
    const isEdit = slide !== null;
    const form = useForm<SlideFormData>({
        judul: slide?.title ?? '',
        // Deskripsi lama tersimpan sebagai HTML; website menampilkannya sebagai teks polos.
        desc: htmlToPlainText(slide?.description),
        button: slide?.button ?? '',
        sort: slide?.sort != null ? String(slide.sort) : nextSort != null ? String(nextSort) : '',
        image: null,
        ...(isEdit ? { _method: 'put' as const } : {}),
    });

    const preview = useMemo(() => (form.data.image ? URL.createObjectURL(form.data.image) : null), [form.data.image]);
    useEffect(() => () => {
        if (preview) URL.revokeObjectURL(preview);
    }, [preview]);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(isEdit ? route('admin.slides.update', slide.id) : route('admin.slides.store'), { forceFormData: true });
    };

    const title = isEdit ? 'Ubah slide' : 'Tambah slide';

    return (
        <AdminLayout title={title} breadcrumbs={[{ label: 'Slide Beranda', href: route('admin.slides.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}>
            <PageHeader title={title} description="Slide tampil bergantian pada bagian atas beranda website." />

            <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_380px]" noValidate>
                <div className="flex min-w-0 flex-col gap-5">
                    <Card>
                        <CardBody className="flex flex-col gap-5">
                            <Field label="Judul" error={form.errors.judul} required>
                                {(field) => <Input {...field} value={form.data.judul} onChange={(e) => form.setData('judul', e.target.value)} maxLength={255} />}
                            </Field>
                            <Field label="Deskripsi" error={form.errors.desc} hint="Teks polos singkat di bawah judul slide, tanpa format. Format lama (HTML) diubah menjadi teks saat disimpan.">
                                {(field) => <Textarea {...field} rows={4} value={form.data.desc} onChange={(e) => form.setData('desc', e.target.value)} maxLength={5000} />}
                            </Field>
                            <Field
                                label="Tautan tombol"
                                error={form.errors.button}
                                hint="Opsional. Diawali https:// atau / (halaman situs ini), mis. https://ecourt.mahkamahagung.go.id atau /halaman/12. Domain tanpa https:// dilengkapi otomatis."
                            >
                                {(field) => (
                                    <Input {...field} value={form.data.button} onChange={(e) => form.setData('button', e.target.value)} maxLength={255} inputMode="url" placeholder="https://" />
                                )}
                            </Field>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader title="Pratinjau" description="Perkiraan potongan gambar di beranda (lebar)." />
                        <CardBody>
                            <div className="relative overflow-hidden rounded-2xl">
                                <MediaImage src={preview ?? slide?.imageUrl} alt="Pratinjau slide" className="aspect-[16/7] w-full" fallbackLabel="Belum ada gambar" />
                                {form.data.judul && (
                                    <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/80 to-transparent p-4 sm:p-6">
                                        <p className="line-clamp-2 font-display text-base font-semibold text-white sm:text-xl">{form.data.judul}</p>
                                        {form.data.desc && <p className="mt-1 line-clamp-2 text-xs text-white/80 sm:text-sm">{form.data.desc}</p>}
                                    </div>
                                )}
                            </div>
                        </CardBody>
                    </Card>
                </div>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardBody className="flex flex-col gap-5">
                            <FileInput
                                label={isEdit ? 'Ganti gambar' : 'Gambar (wajib)'}
                                image
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                value={form.data.image}
                                onChange={(file) => form.setData('image', file)}
                                currentUrl={slide?.imageUrl}
                                currentName={slide?.image}
                                hint="JPG, PNG, atau WEBP · maks. 5 MB · gambar lanskap"
                                // `file` = penolakan MediaStorage (jenis file tidak diizinkan).
                                error={form.errors.image ?? (form.errors as Record<string, string | undefined>).file}
                            />
                            <Field label="Urutan" error={form.errors.sort} hint="Angka kecil tampil lebih dulu. Kosongkan untuk menaruh di akhir.">
                                {(field) => (
                                    <Input {...field} type="number" min={0} max={9999} inputMode="numeric" value={form.data.sort} onChange={(e) => form.setData('sort', e.target.value)} />
                                )}
                            </Field>
                        </CardBody>
                    </Card>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="secondary" href={route('admin.slides.index')}>
                            Batal
                        </Button>
                        <Button type="submit" variant="dark" loading={form.processing}>
                            {isEdit ? 'Simpan perubahan' : 'Simpan slide'}
                        </Button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
