import { useForm } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import type { FormEvent } from 'react';

import { LoginHistory } from '@/components/admin/system/login-history';
import type { UserRow } from '@/components/admin/system/types';
import { UserStatusBadge } from '@/components/admin/system/user-status-badge';
import { PageHeader } from '@/components/admin/page-header';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { DetailList } from '@/components/ui/detail-list';
import { Field } from '@/components/ui/field';
import { FileInput } from '@/components/ui/file-input';
import { Input, PasswordInput } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime, formatNumber } from '@/lib/format';
import type { PageProps } from '@/types';

interface Props {
    profile: UserRow;
}

export default function ProfileEdit({ profile }: PageProps<Props>) {
    const account = useForm<{ full_name: string; username: string; email: string; foto: File | null; _method: 'put' }>({
        full_name: profile.fullName ?? '',
        username: profile.username,
        email: profile.email,
        foto: null,
        _method: 'put',
    });

    const password = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const saveAccount = (event: FormEvent) => {
        event.preventDefault();
        account.post(route('admin.profile.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => account.setData('foto', null),
        });
    };

    const savePassword = (event: FormEvent) => {
        event.preventDefault();
        password.put(route('admin.profile.password'), {
            preserveScroll: true,
            onSuccess: () => password.reset(),
            onError: () => password.reset('current_password', 'password', 'password_confirmation'),
        });
    };

    return (
        <AdminLayout title="Profil saya" breadcrumbs={[{ label: 'Profil saya' }]}>
            <PageHeader title="Profil saya" description="Kelola data diri, foto, dan password akun Anda." />

            <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
                <div className="flex flex-col gap-5">
                    <Card>
                        <CardBody className="flex flex-col items-center gap-3 text-center">
                            <Avatar name={profile.name} src={profile.photo} size="xl" />
                            <div className="min-w-0">
                                <p className="font-display text-lg font-semibold text-fg">{profile.name}</p>
                                <p className="truncate text-[13px] text-muted">
                                    @{profile.username} · {profile.email}
                                </p>
                            </div>
                            <UserStatusBadge status={profile.status} />
                        </CardBody>
                        <div className="border-t border-line p-5 sm:px-6">
                            <DetailList
                                className="sm:grid-cols-1"
                                items={[
                                    { label: 'Login terakhir', value: profile.lastLogin ? formatDateTime(profile.lastLogin) : null },
                                    { label: 'Jumlah aktivitas', value: `${formatNumber(profile.activitiesCount ?? 0)} aktivitas` },
                                ]}
                            />
                        </div>
                    </Card>

                    <Card>
                        <CardHeader title="Login terakhir" description="Lima sesi terakhir akun Anda." />
                        <CardBody>
                            <LoginHistory items={profile.loginHistory ?? []} />
                        </CardBody>
                    </Card>
                </div>

                <div className="flex flex-col gap-5">
                    <Card as="section">
                        <CardHeader title="Data diri" description="Nama dan foto tampil di panel admin dan log aktivitas." />
                        <form onSubmit={saveAccount} noValidate>
                            <CardBody className="grid gap-5 sm:grid-cols-2">
                                <Field label="Nama lengkap" error={account.errors.full_name} required className="sm:col-span-2">
                                    {(field) => (
                                        <Input {...field} autoComplete="name" maxLength={100} value={account.data.full_name} onChange={(e) => account.setData('full_name', e.target.value)} />
                                    )}
                                </Field>
                                <Field label="Username" error={account.errors.username} hint="Dipakai untuk masuk. Huruf, angka, - dan _." required>
                                    {(field) => (
                                        <Input
                                            {...field}
                                            autoComplete="username"
                                            autoCapitalize="none"
                                            spellCheck={false}
                                            maxLength={100}
                                            value={account.data.username}
                                            onChange={(e) => account.setData('username', e.target.value)}
                                        />
                                    )}
                                </Field>
                                <Field label="Email" error={account.errors.email} required>
                                    {(field) => (
                                        <Input
                                            {...field}
                                            type="email"
                                            inputMode="email"
                                            autoComplete="email"
                                            maxLength={100}
                                            value={account.data.email}
                                            onChange={(e) => account.setData('email', e.target.value)}
                                        />
                                    )}
                                </Field>
                                <div className="sm:col-span-2">
                                    <FileInput
                                        label="Foto profil"
                                        image
                                        accept="image/jpeg,image/png,image/webp"
                                        hint="JPG, PNG, atau WEBP, maks. 2 MB."
                                        value={account.data.foto}
                                        onChange={(file) => account.setData('foto', file)}
                                        currentUrl={profile.photo}
                                        currentName={profile.photoFile}
                                        error={account.errors.foto}
                                    />
                                </div>
                            </CardBody>
                            <div className="flex justify-end border-t border-line px-5 py-4 sm:px-6">
                                <Button type="submit" variant="dark" loading={account.processing} className="max-sm:w-full">
                                    Simpan profil
                                </Button>
                            </div>
                        </form>
                    </Card>

                    <Card as="section">
                        <CardHeader title="Ganti password" description="Masukkan password saat ini, lalu password baru minimal 8 karakter." />
                        <form onSubmit={savePassword} noValidate>
                            <CardBody className="grid gap-5 sm:grid-cols-2">
                                <Field label="Password saat ini" error={password.errors.current_password} required className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]">
                                    {(field) => (
                                        <PasswordInput
                                            {...field}
                                            autoComplete="current-password"
                                            value={password.data.current_password}
                                            onChange={(e) => password.setData('current_password', e.target.value)}
                                        />
                                    )}
                                </Field>
                                <Field label="Password baru" error={password.errors.password} required>
                                    {(field) => (
                                        <PasswordInput {...field} autoComplete="new-password" value={password.data.password} onChange={(e) => password.setData('password', e.target.value)} />
                                    )}
                                </Field>
                                <Field label="Ulangi password baru" error={password.errors.password_confirmation} required>
                                    {(field) => (
                                        <PasswordInput
                                            {...field}
                                            autoComplete="new-password"
                                            value={password.data.password_confirmation}
                                            onChange={(e) => password.setData('password_confirmation', e.target.value)}
                                        />
                                    )}
                                </Field>
                            </CardBody>
                            <div className="flex justify-end border-t border-line px-5 py-4 sm:px-6">
                                <Button type="submit" variant="dark" loading={password.processing} icon={<KeyRound className="size-4" />} className="max-sm:w-full">
                                    Ganti password
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
