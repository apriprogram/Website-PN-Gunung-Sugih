import { router, useForm } from '@inertiajs/react';
import { Check, FolderTree, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';

import type { EmployeeCategoryRow } from './types';

interface Props {
    open: boolean;
    onClose: () => void;
    /** Dari props halaman Pegawai; ikut diperbarui otomatis setelah simpan/hapus. */
    categories: EmployeeCategoryRow[];
}

const visitOptions = { preserveScroll: true, preserveState: true } as const;

/** Modal CRUD kategori pegawai. Kategori yang masih dipakai ditolak server dengan pesan jelas. */
export function EmployeeCategoryManager({ open, onClose, categories }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState<EmployeeCategoryRow | null>(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);
    /** Pesan penolakan hapus, ditampilkan di baris kategori yang bersangkutan. */
    const [notice, setNotice] = useState<{ id: number; message: string } | null>(null);

    const create = useForm({ title: '', sort: '' });

    const submitCreate = (event: FormEvent) => {
        event.preventDefault();
        setNotice(null);
        create.post(route('admin.employee-categories.store'), {
            ...visitOptions,
            onSuccess: () => create.reset(),
        });
    };

    const confirmDelete = () => {
        if (!deleting) return;
        const target = deleting;
        router.delete(route('admin.employee-categories.destroy', target.id), {
            ...visitOptions,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
            onSuccess: () => setNotice(null),
            onError: (errors) => setNotice({ id: target.id, message: errors.category ?? 'Kategori gagal dihapus.' }),
        });
    };

    const close = () => {
        setEditingId(null);
        setNotice(null);
        create.clearErrors();
        onClose();
    };

    return (
        <Modal open={open} onClose={close} title="Kelola kategori pegawai" description="Kategori mengelompokkan pegawai di halaman profil website, diurutkan menurut nomor urut. Urutan yang dikosongkan berarti paling akhir." size="md">
            <div className="flex flex-col gap-5">
                <form onSubmit={submitCreate} className="flex flex-col gap-2 rounded-2xl bg-surface-muted p-3 sm:p-4" noValidate>
                    <p className="text-[13px] font-medium text-fg">Tambah kategori</p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Input
                            aria-label="Nama kategori baru"
                            placeholder="Nama kategori, mis. Hakim"
                            className="flex-1"
                            value={create.data.title}
                            maxLength={255}
                            aria-invalid={create.errors.title ? true : undefined}
                            onChange={(event) => create.setData('title', event.target.value)}
                        />
                        <Input
                            aria-label="Urutan kategori baru"
                            placeholder="Urutan"
                            type="number"
                            min={0}
                            max={127}
                            inputMode="numeric"
                            className="sm:w-28"
                            value={create.data.sort}
                            aria-invalid={create.errors.sort ? true : undefined}
                            onChange={(event) => create.setData('sort', event.target.value)}
                        />
                        <Button type="submit" variant="dark" loading={create.processing} icon={<Plus className="size-4" />}>
                            Tambah
                        </Button>
                    </div>
                    {(create.errors.title || create.errors.sort) && (
                        <p className="text-xs font-medium text-danger" role="alert">
                            {create.errors.title ?? create.errors.sort}
                        </p>
                    )}
                </form>

                {categories.length === 0 ? (
                    <EmptyState icon={<FolderTree />} title="Belum ada kategori" className="py-8" />
                ) : (
                    <ul className="divide-y divide-line rounded-2xl ring-1 ring-line ring-inset">
                        {categories.map((category) =>
                            editingId === category.id ? (
                                <CategoryEditRow key={category.id} category={category} onDone={() => setEditingId(null)} />
                            ) : (
                                <li key={category.id} className="px-3 py-2.5 sm:px-4">
                                    <div className="flex items-center gap-3">
                                        <span className="w-8 shrink-0 text-center text-xs font-semibold text-subtle tabular-nums" title="Urutan">
                                            {category.sort ?? '–'}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium text-fg">{category.title}</p>
                                            <Badge tone={category.employeesCount ? 'neutral' : 'warning'} className="mt-0.5">
                                                {category.employeesCount ?? 0} pegawai
                                            </Badge>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-1">
                                            <IconButton
                                                label={`Ubah kategori ${category.title}`}
                                                icon={<Pencil />}
                                                tone="primary"
                                                size="md"
                                                onClick={() => {
                                                    setNotice(null);
                                                    setEditingId(category.id);
                                                }}
                                            />
                                            <IconButton
                                                label={`Hapus kategori ${category.title}`}
                                                icon={<Trash2 />}
                                                tone="danger"
                                                size="md"
                                                onClick={() => {
                                                    setNotice(null);
                                                    setDeleting(category);
                                                }}
                                            />
                                        </div>
                                    </div>
                                    {notice?.id === category.id && (
                                        <p className="mt-2 rounded-control bg-danger-soft px-3.5 py-2.5 text-[13px] font-medium text-danger" role="alert">
                                            {notice.message}
                                        </p>
                                    )}
                                </li>
                            ),
                        )}
                    </ul>
                )}
            </div>

            {/* Dirender di dalam modal agar klik pada dialog konfirmasi tidak menutup modal induk. */}
            <ConfirmDialog
                open={deleting !== null}
                onClose={() => !deleteProcessing && setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Hapus kategori?"
                description={
                    deleting && (
                        <>
                            Kategori <strong className="font-semibold text-fg">{deleting.title}</strong> akan dihapus permanen.
                            {(deleting.employeesCount ?? 0) > 0 && ` Kategori ini masih dipakai ${deleting.employeesCount} pegawai sehingga akan ditolak.`}
                        </>
                    )
                }
            />
        </Modal>
    );
}

function CategoryEditRow({ category, onDone }: { category: EmployeeCategoryRow; onDone: () => void }) {
    const form = useForm({ title: category.title, sort: category.sort === null ? '' : String(category.sort) });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(route('admin.employee-categories.update', category.id), { ...visitOptions, onSuccess: onDone });
    };

    return (
        <li className="px-3 py-3 sm:px-4">
            <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row sm:items-center" noValidate>
                <Input
                    aria-label="Nama kategori"
                    className="flex-1"
                    value={form.data.title}
                    maxLength={255}
                    autoFocus
                    aria-invalid={form.errors.title ? true : undefined}
                    onChange={(event) => form.setData('title', event.target.value)}
                />
                <Input
                    aria-label="Urutan"
                    type="number"
                    min={0}
                    max={127}
                    inputMode="numeric"
                    className="sm:w-24"
                    value={form.data.sort}
                    aria-invalid={form.errors.sort ? true : undefined}
                    onChange={(event) => form.setData('sort', event.target.value)}
                />
                <div className="flex items-center justify-end gap-1">
                    <IconButton label="Batal ubah" icon={<X />} size="md" onClick={onDone} />
                    <IconButton label="Simpan kategori" icon={<Check />} size="md" tone="primary" type="submit" disabled={form.processing} />
                </div>
            </form>
            {(form.errors.title || form.errors.sort) && (
                <p className="mt-1.5 text-xs font-medium text-danger" role="alert">
                    {form.errors.title ?? form.errors.sort}
                </p>
            )}
        </li>
    );
}
