import { useForm } from '@inertiajs/react';
import { FileText, Link2, Wand2 } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';

import { PagePicker, type PageOption } from '@/components/admin/system/page-picker';
import type { MenuLinkType, MenuRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/cn';
import type { Option, PageProps } from '@/types';

interface ParentOption {
    value: number;
    label: string;
    depth: number;
    active: boolean;
}

interface Props {
    menu: MenuRow | null;
    defaultParentId: number;
    /** Diisi bila induk menu ini sudah terhapus (menu yatim dari data lama). */
    orphanParentId?: number | null;
    parentOptions: ParentOption[];
    pageOptions: PageOption[];
    linkTypeOptions: Option<MenuLinkType>[];
}

const linkTypeInfo: Record<MenuLinkType, { icon: ReactNode; description: string }> = {
    page: { icon: <FileText className="size-4" />, description: 'Membuka halaman statis yang dikelola di modul Halaman.' },
    external: { icon: <Link2 className="size-4" />, description: 'Alamat lengkap (https://…) atau jalur di website ini.' },
    auto: { icon: <Wand2 className="size-4" />, description: 'Tanpa tautan: untuk menu induk, atau dikenali dari nama (mis. Beranda, Berita).' },
};

/** Tambah & ubah menu navigasi: `menu === null` berarti tambah. */
export default function MenuForm({ menu, defaultParentId, orphanParentId = null, parentOptions, pageOptions, linkTypeOptions }: PageProps<Props>) {
    const isEdit = menu !== null;
    const form = useForm({
        menu_name: menu?.name ?? '',
        parent_id: defaultParentId,
        link_type: (menu?.linkType ?? 'page') as MenuLinkType,
        menu_data: menu?.pageId ?? (null as number | null),
        menu_external_link: menu?.externalLink ?? '',
        new_tab: menu?.newTab ?? false,
        menu_status: menu ? menu.status === 1 : true,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (isEdit) {
            form.put(route('admin.menus.update', menu.id));
        } else {
            form.post(route('admin.menus.store'));
        }
    };

    const title = isEdit ? 'Ubah menu' : 'Tambah menu';
    const parentSelectOptions = [
        { value: 0, label: 'Tidak ada (menu utama)' },
        ...(orphanParentId ? [{ value: orphanParentId, label: `Induk tidak ditemukan (#${orphanParentId}) — biarkan seperti semula` }] : []),
        ...parentOptions.map((option) => ({
            value: option.value,
            // Spasi tak-terputus: spasi biasa di <option> dirapatkan oleh browser.
            label: `${'\u00A0'.repeat(option.depth * 3)}${option.depth > 0 ? '└ ' : ''}${option.label}${option.active ? '' : ' (nonaktif)'}`,
        })),
    ];

    return (
        <AdminLayout title={title} breadcrumbs={[{ label: 'Menu Navigasi', href: route('admin.menus.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}>
            <PageHeader title={title} description="Slug menu dibuat otomatis dari nama dan menu induk." />

            <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_340px]" noValidate>
                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Menu" />
                        <CardBody className="flex flex-col gap-5">
                            <Field label="Nama menu" error={form.errors.menu_name} required>
                                {(field) => <Input {...field} maxLength={255} value={form.data.menu_name} onChange={(e) => form.setData('menu_name', e.target.value)} />}
                            </Field>
                            <Field label="Menu induk" error={form.errors.parent_id} hint="Pilih menu utama atau submenu sebagai induk. Menu ini sendiri dan submenunya tidak dapat dipilih.">
                                {(field) => (
                                    <Select
                                        {...field}
                                        options={parentSelectOptions}
                                        value={form.data.parent_id}
                                        onChange={(e) => form.setData('parent_id', Number(e.target.value))}
                                    />
                                )}
                            </Field>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader title="Tautan" description="Tentukan ke mana menu mengarah saat diklik." />
                        <CardBody className="flex flex-col gap-5">
                            <fieldset>
                                <legend className="sr-only">Jenis tautan</legend>
                                <div className="grid gap-2 sm:grid-cols-3">
                                    {linkTypeOptions.map((option) => {
                                        const checked = form.data.link_type === option.value;
                                        return (
                                            <label
                                                key={option.value}
                                                className={cn(
                                                    'flex cursor-pointer flex-col gap-1.5 rounded-2xl p-3.5 ring-1 ring-inset transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary',
                                                    checked ? 'bg-primary-soft ring-primary/40' : 'ring-line-strong hover:bg-surface-muted',
                                                )}
                                            >
                                                <input
                                                    type="radio"
                                                    name="link_type"
                                                    value={option.value}
                                                    checked={checked}
                                                    onChange={() => form.setData('link_type', option.value)}
                                                    className="sr-only"
                                                />
                                                <span className={cn('flex items-center gap-2 text-[13px] font-semibold', checked ? 'text-primary' : 'text-fg')}>
                                                    {linkTypeInfo[option.value].icon}
                                                    {option.label}
                                                </span>
                                                <span className="text-xs text-muted">{linkTypeInfo[option.value].description}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                                {form.errors.link_type && (
                                    <p className="mt-1.5 text-xs font-medium text-danger" role="alert">
                                        {form.errors.link_type}
                                    </p>
                                )}
                            </fieldset>

                            {form.data.link_type === 'page' && (
                                <Field label="Halaman" error={form.errors.menu_data} hint={`${pageOptions.length} halaman tersedia. Halaman berlabel Draf belum tampil di website.`} required>
                                    {(field) => <PagePicker {...field} options={pageOptions} value={form.data.menu_data} onChange={(value) => form.setData('menu_data', value)} />}
                                </Field>
                            )}

                            {form.data.link_type === 'external' && (
                                <Field
                                    label="Tautan"
                                    error={form.errors.menu_external_link}
                                    hint={
                                        <>
                                            Contoh: <span className="font-mono">https://sipp.pn-gunungsugih.go.id</span> atau{' '}
                                            <span className="font-mono">{'{url}'}/hubungi-kami</span> ({'{url}'} = alamat website ini).
                                        </>
                                    }
                                    required
                                >
                                    {(field) => (
                                        <Input
                                            {...field}
                                            inputMode="url"
                                            autoComplete="off"
                                            spellCheck={false}
                                            maxLength={255}
                                            className="font-mono"
                                            value={form.data.menu_external_link}
                                            onChange={(e) => form.setData('menu_external_link', e.target.value)}
                                        />
                                    )}
                                </Field>
                            )}

                            {form.data.link_type === 'auto' && (
                                <p className="rounded-2xl bg-surface-muted px-4 py-3 text-[13px] text-muted">
                                    Menu tanpa tautan berfungsi sebagai pembuka submenu. Beberapa nama dikenali otomatis, misalnya Beranda, Berita, Pengumuman,
                                    Hubungi Kami, FAQ, dan Zona Integritas.
                                </p>
                            )}
                        </CardBody>
                    </Card>
                </div>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Pengaturan" />
                        <CardBody className="flex flex-col gap-5">
                            <Switch
                                label="Buka di tab baru"
                                description="Disarankan untuk tautan ke situs lain."
                                checked={form.data.new_tab}
                                onChange={(checked) => form.setData('new_tab', checked)}
                            />
                            <Switch
                                label="Aktif"
                                description="Menu nonaktif tidak tampil di website."
                                checked={form.data.menu_status}
                                onChange={(checked) => form.setData('menu_status', checked)}
                            />
                            {isEdit && menu.slug && (
                                <p className="text-xs break-all text-muted">
                                    Slug saat ini: <span className="font-display text-fg">{menu.slug}</span>
                                </p>
                            )}
                        </CardBody>
                    </Card>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="secondary" href={route('admin.menus.index')}>
                            Batal
                        </Button>
                        <Button type="submit" variant="dark" loading={form.processing}>
                            {isEdit ? 'Simpan perubahan' : 'Simpan menu'}
                        </Button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
