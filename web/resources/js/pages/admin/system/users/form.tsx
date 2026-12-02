import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import type { UserRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { FileInput } from '@/components/ui/file-input';
import { Input, PasswordInput } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import AdminLayout from '@/layouts/admin-layout';
import type { PageProps } from '@/types';

interface Props {
    user: UserRow | null;
}

interface FormData {
    full_name: string;
    username: string;
    email: string;
    status: boolean;
    foto: File | null;
    password: string;
    password_confirmation: string;
    _method?: 'put';
}

/** Tambah & ubah pengguna: `user === null` berarti tambah. */
export default function UserForm({ user }: PageProps<Props>) {
    const isEdit = user !== null;
    const isSelf = user?.isSelf ?? false;
    const form = useForm<FormData>({
        full_name: user?.fullName ?? '',
        username: user?.username ?? '',
        email: user?.email ?? '',
        status: user ? user.status === 1 : true,
        foto: null,
        password: '',
        password_confirmation: '',
        ...(isEdit ? { _method: 'put' as const } : {}),
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const url = isEdit ? route('admin.users.update', user.id) : route('admin.users.store');
        // Multipart wajib POST; untuk ubah, `_method: 'put'` ikut di data.
        form.post(url, {
            forceFormData: true,
            onError: () => form.reset('password', 'password_confirmation'),
        });
    };

    const title = isEdit ? 'Ubah pengguna' : 'Tambah pengguna';

    return (
        <AdminLayout title={title} breadcrumbs={[{ label: 'Pengguna', href: route('admin.users.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}>
            <PageHeader title={title} description={isEdit ? `Perbarui data akun @${user.username}.` : 'Buat akun baru untuk mengelola website.'} />

            <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_360px]" noValidate>
                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Data akun" />
                        <CardBody className="grid gap-5 sm:grid-cols-2">
                            <Field label="Nama lengkap" error={form.errors.full_name} required className="sm:col-span-2">
                                {(field) => <Input {...field} autoComplete="name" maxLength={100} value={form.data.full_name} onChange={(e) => form.setData('full_name', e.target.value)} />}
                            </Field>
                            <Field label="Username" error={form.errors.username} hint="Huruf, angka, - dan _ (tanpa spasi)." required>
                                {(field) => (
                                    <Input
                                        {...field}
                                        autoComplete="off"
                                        autoCapitalize="none"
                                        spellCheck={false}
                                        maxLength={100}
                                        value={form.data.username}
                                        onChange={(e) => form.setData('username', e.target.value)}
                                    />
                                )}
                            </Field>
                            <Field label="Email" error={form.errors.email} required>
                                {(field) => (
                                    <Input {...field} type="email" inputMode="email" autoComplete="off" maxLength={100} value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                                )}
                            </Field>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader
                            title="Password"
                            description={isEdit ? 'Kosongkan bila password tidak diganti.' : 'Minimal 8 karakter. Sampaikan kepada pengguna secara aman.'}
                        />
                        <CardBody className="grid gap-5 sm:grid-cols-2">
                            <Field label={isEdit ? 'Password baru' : 'Password'} error={form.errors.password} required={!isEdit}>
                                {(field) => (
                                    <PasswordInput {...field} autoComplete="new-password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                                )}
                            </Field>
                            <Field label="Ulangi password" error={form.errors.password_confirmation} required={!isEdit}>
                                {(field) => (
                                    <PasswordInput
                                        {...field}
                                        autoComplete="new-password"
                                        value={form.data.password_confirmation}
                                        onChange={(e) => form.setData('password_confirmation', e.target.value)}
                                    />
                                )}
                            </Field>
                        </CardBody>
                    </Card>
                </div>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Foto & status" />
                        <CardBody className="flex flex-col gap-5">
                            <FileInput
                                label="Foto profil"
                                image
                                accept="image/jpeg,image/png,image/webp"
                                hint="JPG, PNG, atau WEBP, maks. 2 MB."
                                value={form.data.foto}
                                onChange={(file) => form.setData('foto', file)}
                                currentUrl={user?.photo}
                                currentName={user?.photoFile}
                                error={form.errors.foto}
                            />
                            <div className="flex flex-col gap-1.5">
                                <Switch
                                    label="Akun aktif"
                                    description={isSelf ? 'Akun yang sedang Anda pakai tidak dapat dinonaktifkan.' : 'Akun nonaktif tidak dapat masuk ke panel admin.'}
                                    checked={form.data.status}
                                    disabled={isSelf}
                                    onChange={(checked) => form.setData('status', checked)}
                                />
                                {form.errors.status && (
                                    <p className="text-xs font-medium text-danger" role="alert">
                                        {form.errors.status}
                                    </p>
                                )}
                            </div>
                        </CardBody>
                    </Card>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="secondary" href={route('admin.users.index')}>
                            Batal
                        </Button>
                        <Button type="submit" variant="dark" loading={form.processing}>
                            {isEdit ? 'Simpan perubahan' : 'Simpan pengguna'}
                        </Button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
