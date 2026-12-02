import { useForm } from '@inertiajs/react';
import { ExternalLink, ImageIcon, Lightbulb, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeleteConfirm } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { FileInput } from '@/components/ui/file-input';
import { IconButton } from '@/components/ui/icon-button';
import { Input, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import AdminLayout from '@/layouts/admin-layout';
import type { PageProps } from '@/types';

interface Innovation {
    id: number;
    title: string;
    description: string | null;
    link: string;
    image: string | null;
    imageUrl: string | null;
}

interface Props {
    innovations: Innovation[];
    usingDefaults: boolean;
    defaults: { label: string; description?: string; url: string }[];
}

interface FormData {
    title: string;
    description: string;
    link: string;
    image: File | null;
    remove_image: boolean;
}

const EMPTY: FormData = { title: '', description: '', link: '', image: null, remove_image: false };

/** Kelola kartu Inovasi Satker di beranda: gambar, nama, deskripsi singkat, tautan (dibuka di tab baru). */
export default function InnovationIndex({ innovations, usingDefaults, defaults }: PageProps<Props>) {
    const [editing, setEditing] = useState<Innovation | null>(null);
    const [open, setOpen] = useState(false);
    const del = useDeleteConfirm();
    const form = useForm<FormData>(EMPTY);

    const openForm = (item: Innovation | null) => {
        form.clearErrors();
        form.setData(item ? { title: item.title, description: item.description ?? '', link: item.link, image: null, remove_image: false } : EMPTY);
        setEditing(item);
        setOpen(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const url = editing ? route('admin.innovations.update', editing.id) : route('admin.innovations.store');
        form.post(url, { forceFormData: true, preserveScroll: true, onSuccess: () => setOpen(false) });
    };

    return (
        <AdminLayout title="Inovasi Satker" breadcrumbs={[{ label: 'Inovasi Satker' }]}>
            <PageHeader
                title="Inovasi Satker"
                description="Kartu inovasi di beranda website. Klik kartu di website membuka tautan inovasi di tab baru."
                actions={
                    <Button variant="dark" onClick={() => openForm(null)} icon={<Plus className="size-4" />}>
                        Tambah inovasi
                    </Button>
                }
            />

            {usingDefaults && (
                <div className="mb-5 rounded-2xl bg-gold-soft px-5 py-4 text-[13px] text-gold-foreground">
                    Belum ada inovasi yang disimpan. Website sementara menampilkan daftar bawaan:{' '}
                    <strong>{defaults.map((item) => item.label).join(', ')}</strong>. Setelah Anda menambah inovasi, daftar bawaan tidak dipakai lagi.
                </div>
            )}

            {innovations.length === 0 ? (
                <Card>
                    <EmptyState
                        icon={<Lightbulb />}
                        title="Belum ada inovasi"
                        description="Tambahkan inovasi beserta gambar, deskripsi singkat, dan tautannya."
                        action={
                            <Button variant="dark" onClick={() => openForm(null)} icon={<Plus className="size-4" />}>
                                Tambah inovasi
                            </Button>
                        }
                    />
                </Card>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {innovations.map((item) => (
                        <Card key={item.id} className="flex flex-col overflow-hidden">
                            <div className="flex aspect-[16/9] items-center justify-center bg-surface-muted text-subtle">
                                {item.imageUrl ? <img src={item.imageUrl} alt="" className="size-full object-cover" /> : <ImageIcon className="size-8" aria-hidden />}
                            </div>
                            <div className="flex flex-1 flex-col gap-1 p-5">
                                <p className="font-display text-base font-semibold text-fg">{item.title}</p>
                                {item.description && <p className="line-clamp-2 text-[13px] text-muted">{item.description}</p>}
                                <a href={item.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-w-0 items-center gap-1 text-[12px] text-primary hover:underline">
                                    <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                                    <span className="truncate">{item.link}</span>
                                </a>
                            </div>
                            <div className="flex justify-end gap-1 border-t border-line px-3 py-2">
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" onClick={() => openForm(item)} />
                                <IconButton label="Hapus" icon={<Trash2 />} tone="danger" onClick={() => del.ask(route('admin.innovations.destroy', item.id), item.title)} />
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <Modal
                open={open}
                onClose={() => !form.processing && setOpen(false)}
                title={editing ? 'Ubah inovasi' : 'Tambah inovasi'}
                description="Gambar tampil besar di kartu beranda (disarankan rasio 16:9, maks. 2 MB)."
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setOpen(false)} disabled={form.processing}>
                            Batal
                        </Button>
                        <Button variant="dark" type="submit" form="innovation-form" loading={form.processing}>
                            {editing ? 'Simpan perubahan' : 'Simpan inovasi'}
                        </Button>
                    </>
                }
            >
                <form id="innovation-form" onSubmit={submit} className="flex flex-col gap-5">
                    <FileInput
                        label="Gambar"
                        image
                        accept="image/jpeg,image/png,image/webp"
                        hint="JPG, PNG, atau WEBP · maks. 2 MB"
                        value={form.data.image}
                        onChange={(file) => form.setData((data) => ({ ...data, image: file, remove_image: false }))}
                        currentUrl={editing && !form.data.remove_image ? editing.imageUrl : null}
                        currentName={editing && !form.data.remove_image ? editing.image : null}
                        error={form.errors.image}
                    />
                    {editing?.imageUrl && !form.data.image && !form.data.remove_image && (
                        <button type="button" onClick={() => form.setData('remove_image', true)} className="-mt-3 w-fit text-[12px] font-medium text-danger hover:underline">
                            Hapus gambar
                        </button>
                    )}
                    <Field label="Nama inovasi" required error={form.errors.title}>
                        {(field) => <Input {...field} maxLength={100} value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} placeholder="Mis. SIMABARA" />}
                    </Field>
                    <Field label="Deskripsi singkat" error={form.errors.description} hint={`${form.data.description.length}/160 karakter`}>
                        {(field) => <Textarea {...field} rows={2} maxLength={160} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />}
                    </Field>
                    <Field label="Tautan" required error={form.errors.link} hint="Alamat lengkap, diawali https://. Dibuka di tab baru.">
                        {(field) => <Input {...field} type="url" maxLength={255} value={form.data.link} onChange={(e) => form.setData('link', e.target.value)} placeholder="https://" />}
                    </Field>
                </form>
            </Modal>

            {del.dialog}
        </AdminLayout>
    );
}
