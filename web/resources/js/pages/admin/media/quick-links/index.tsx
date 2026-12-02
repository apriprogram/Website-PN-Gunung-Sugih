// Ikon kartu aplikasi memakai Font Awesome (sama dengan website publik).
import '@fortawesome/fontawesome-free/css/all.min.css';

import { useForm } from '@inertiajs/react';
import { AppWindow, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeleteConfirm } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/cn';
import AdminLayout from '@/layouts/admin-layout';
import type { PageProps } from '@/types';

interface QuickLink {
    id: number;
    title: string;
    icon: string;
    link: string;
    sort: number;
}

interface FormData {
    title: string;
    icon: string;
    link: string;
    sort: number;
}

/** Pilihan ikon cepat (Font Awesome solid) yang umum untuk layanan pengadilan. */
const ICONS = [
    'fa-scale-balanced', 'fa-gavel', 'fa-file-signature', 'fa-folder-open', 'fa-book', 'fa-square-poll-vertical',
    'fa-landmark', 'fa-cart-shopping', 'fa-shield', 'fa-lightbulb', 'fa-building-columns', 'fa-file-lines',
    'fa-users', 'fa-user-tie', 'fa-headset', 'fa-envelope', 'fa-phone', 'fa-calendar-days',
    'fa-magnifying-glass', 'fa-globe', 'fa-laptop', 'fa-mobile-screen', 'fa-comments', 'fa-circle-info',
    'fa-hand-holding-heart', 'fa-wheelchair', 'fa-money-bill-wave', 'fa-chart-line', 'fa-clipboard-check', 'fa-award',
].map((name) => `fa-solid ${name}`);

/** Kelola kartu aplikasi layanan di hero beranda: ikon, nama, tautan, urutan. */
export default function QuickLinkIndex({ links }: PageProps<{ links: QuickLink[] }>) {
    const [editing, setEditing] = useState<QuickLink | null>(null);
    const [open, setOpen] = useState(false);
    const del = useDeleteConfirm();
    const nextSort = links.reduce((max, item) => Math.max(max, item.sort), 0) + 1;
    const form = useForm<FormData>({ title: '', icon: ICONS[0], link: '', sort: nextSort });

    const openForm = (item: QuickLink | null) => {
        form.clearErrors();
        form.setData(item ? { title: item.title, icon: item.icon, link: item.link, sort: item.sort } : { title: '', icon: ICONS[0], link: 'https://', sort: nextSort });
        setEditing(item);
        setOpen(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };
        if (editing) form.put(route('admin.quick-links.update', editing.id), options);
        else form.post(route('admin.quick-links.store'), options);
    };

    return (
        <AdminLayout title="Aplikasi Layanan" breadcrumbs={[{ label: 'Aplikasi Layanan' }]}>
            <PageHeader
                title="Aplikasi Layanan"
                description="Kartu aplikasi di bagian bawah hero beranda (e-Court, SIPP, dan lainnya). Tampil sesuai urutan."
                actions={
                    <Button variant="dark" onClick={() => openForm(null)} icon={<Plus className="size-4" />}>
                        Tambah aplikasi
                    </Button>
                }
            />

            <Card>
                <div className="py-2">
                    <DataTable
                        rows={links}
                        rowKey={(row) => row.id}
                        empty={<EmptyState icon={<AppWindow />} title="Belum ada aplikasi" description="Tambahkan kartu aplikasi layanan untuk beranda." />}
                        columns={[
                            { key: 'sort', header: 'Urutan', align: 'center', className: 'w-20', cell: (row) => <span className="text-muted tabular-nums">{row.sort}</span> },
                            {
                                key: 'title',
                                header: 'Aplikasi',
                                cell: (row) => (
                                    <span className="flex items-center gap-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                            <i aria-hidden className={cn(row.icon, 'text-lg')} />
                                        </span>
                                        <span className="font-medium">{row.title}</span>
                                    </span>
                                ),
                            },
                            {
                                key: 'link',
                                header: 'Tautan',
                                className: 'max-w-80',
                                cell: (row) => (
                                    <a href={row.link} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 text-[13px] text-primary hover:underline">
                                        <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                                        <span className="truncate">{row.link}</span>
                                    </a>
                                ),
                            },
                        ]}
                        actions={(row) => (
                            <>
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" onClick={() => openForm(row)} />
                                <IconButton label="Hapus" icon={<Trash2 />} tone="danger" onClick={() => del.ask(route('admin.quick-links.destroy', row.id), row.title)} />
                            </>
                        )}
                    />
                </div>
            </Card>

            <Modal
                open={open}
                onClose={() => !form.processing && setOpen(false)}
                title={editing ? 'Ubah aplikasi' : 'Tambah aplikasi'}
                size="lg"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setOpen(false)} disabled={form.processing}>
                            Batal
                        </Button>
                        <Button variant="dark" type="submit" form="quick-link-form" loading={form.processing}>
                            {editing ? 'Simpan perubahan' : 'Simpan aplikasi'}
                        </Button>
                    </>
                }
            >
                <form id="quick-link-form" onSubmit={submit} className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_120px]">
                    <Field label="Nama aplikasi" required error={form.errors.title}>
                        {(field) => <Input {...field} maxLength={60} value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} placeholder="Mis. e-Court" />}
                    </Field>
                    <Field label="Urutan" required error={form.errors.sort}>
                        {(field) => <Input {...field} type="number" min={0} max={999} value={form.data.sort} onChange={(e) => form.setData('sort', Number(e.target.value))} />}
                    </Field>
                    <Field label="Tautan" required error={form.errors.link} hint="https://… dibuka di tab baru; #inovasi-satker untuk lompat ke bagian di beranda." className="sm:col-span-2">
                        {(field) => <Input {...field} maxLength={255} value={form.data.link} onChange={(e) => form.setData('link', e.target.value)} placeholder="https://" />}
                    </Field>
                    <div className="flex flex-col gap-2 sm:col-span-2">
                        <span className="text-[13px] font-medium text-fg">
                            Ikon <span className="text-danger">*</span>
                        </span>
                        <div className="grid grid-cols-6 gap-2 sm:grid-cols-10" role="radiogroup" aria-label="Pilih ikon">
                            {ICONS.map((icon) => {
                                const active = form.data.icon === icon;
                                return (
                                    <button
                                        key={icon}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        aria-label={icon.replace('fa-solid fa-', '')}
                                        onClick={() => form.setData('icon', icon)}
                                        className={cn(
                                            'flex aspect-square items-center justify-center rounded-xl text-lg transition-colors',
                                            active ? 'bg-primary text-white' : 'bg-surface-muted text-fg hover:bg-primary-soft hover:text-primary',
                                        )}
                                    >
                                        <i aria-hidden className={icon} />
                                    </button>
                                );
                            })}
                        </div>
                        <Field label="Atau tulis kelas ikon Font Awesome" error={form.errors.icon} hint="Contoh: fa-solid fa-gavel (lihat fontawesome.com/icons).">
                            {(field) => (
                                <Input {...field} value={form.data.icon} onChange={(e) => form.setData('icon', e.target.value)} leading={<i aria-hidden className={form.data.icon} />} />
                            )}
                        </Field>
                    </div>
                </form>
            </Modal>

            {del.dialog}
        </AdminLayout>
    );
}
