import { useForm } from '@inertiajs/react';
import { Mail, MapPin } from 'lucide-react';
import type { FormEvent } from 'react';

import { SocialIcon, socialLabels, type SocialNetwork } from '@/components/admin/system/social-icons';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/cn';
import type { PageProps } from '@/types';

const networks: SocialNetwork[] = ['facebook', 'instagram', 'youtube', 'twitter'];

const placeholders: Record<SocialNetwork, string> = {
    facebook: 'https://www.facebook.com/nama-akun',
    instagram: 'https://www.instagram.com/nama-akun/',
    youtube: 'https://www.youtube.com/@nama-kanal',
    twitter: 'https://x.com/nama-akun',
};

interface Props {
    links: Record<SocialNetwork, string>;
    email: string;
    address: string;
}

type FormData = Record<SocialNetwork, string> & { email: string; address: string };

function isUrl(value: string): boolean {
    return /^https?:\/\/\S+\.\S+/i.test(value.trim());
}

export default function SocialMediaEdit({ links, email, address }: PageProps<Props>) {
    const form = useForm<FormData>({ ...links, email, address });
    const emailActive = /^\S+@\S+\.\S+$/.test(form.data.email.trim());

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.put(route('admin.social-media.update'), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };

    return (
        <AdminLayout title="Media Sosial" breadcrumbs={[{ label: 'Media Sosial' }]}>
            <PageHeader title="Media Sosial" description="Tautan akun, email, dan alamat resmi yang tampil di header dan footer website. Kosongkan bila tidak digunakan." />

            <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_360px]" noValidate>
                <Card>
                    <CardHeader title="Tautan akun" description="Gunakan alamat lengkap yang diawali https://." />
                    <CardBody className="flex flex-col gap-5">
                        {networks.map((network) => (
                            <Field key={network} label={socialLabels[network]} error={form.errors[network]}>
                                {(field) => (
                                    <Input
                                        {...field}
                                        type="url"
                                        inputMode="url"
                                        autoComplete="off"
                                        maxLength={255}
                                        placeholder={placeholders[network]}
                                        leading={<SocialIcon network={network} />}
                                        value={form.data[network]}
                                        onChange={(e) => form.setData(network, e.target.value)}
                                    />
                                )}
                            </Field>
                        ))}
                        <Field label="Email resmi" error={form.errors.email}>
                            {(field) => (
                                <Input
                                    {...field}
                                    type="email"
                                    inputMode="email"
                                    autoComplete="off"
                                    maxLength={100}
                                    placeholder="ptsp@contoh.go.id"
                                    leading={<Mail className="size-4" aria-hidden />}
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                />
                            )}
                        </Field>
                        <Field label="Alamat kantor" hint="Tampil di bagian atas website, footer, dan Hubungi Kami. Kosongkan untuk memakai alamat bawaan." error={form.errors.address}>
                            {(field) => (
                                <Input
                                    {...field}
                                    autoComplete="off"
                                    maxLength={255}
                                    placeholder="Jl. Negara No. 100, Kec. Gunung Sugih, Kab. Lampung Tengah, Lampung"
                                    leading={<MapPin className="size-4" aria-hidden />}
                                    value={form.data.address}
                                    onChange={(e) => form.setData('address', e.target.value)}
                                />
                            )}
                        </Field>
                    </CardBody>
                </Card>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Pratinjau" description="Ikon yang aktif akan tampil di website." />
                        <CardBody>
                            <ul className="grid grid-cols-2 gap-3">
                                {networks.map((network) => {
                                    const url = form.data[network].trim();
                                    const active = isUrl(url);
                                    const content = (
                                        <>
                                            <span
                                                className={cn(
                                                    'flex size-10 items-center justify-center rounded-full [&_svg]:size-[18px]',
                                                    active ? 'bg-ink text-gold' : 'bg-surface-muted text-subtle',
                                                )}
                                            >
                                                <SocialIcon network={network} />
                                            </span>
                                            <span className="min-w-0 text-center">
                                                <span className="block text-[13px] font-medium text-fg">{socialLabels[network]}</span>
                                                <span className={cn('block text-[11px]', active ? 'text-success' : 'text-subtle')}>{active ? 'Aktif' : 'Belum diisi'}</span>
                                            </span>
                                        </>
                                    );
                                    return (
                                        <li key={network}>
                                            {active ? (
                                                <a
                                                    href={url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex flex-col items-center gap-2 rounded-2xl p-3 ring-1 ring-line ring-inset transition-colors hover:bg-surface-muted"
                                                >
                                                    {content}
                                                </a>
                                            ) : (
                                                <div className="flex flex-col items-center gap-2 rounded-2xl p-3 ring-1 ring-line ring-dashed ring-inset">{content}</div>
                                            )}
                                        </li>
                                    );
                                })}
                                <li className="col-span-2">
                                    <div className={cn('flex items-center gap-3 rounded-2xl p-3 ring-1 ring-line ring-inset', !emailActive && 'ring-dashed')}>
                                        <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', emailActive ? 'bg-ink text-gold' : 'bg-surface-muted text-subtle')}>
                                            <Mail className="size-[18px]" aria-hidden />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block truncate text-[13px] font-medium text-fg">{emailActive ? form.data.email.trim() : 'Email'}</span>
                                            <span className={cn('block text-[11px]', emailActive ? 'text-success' : 'text-subtle')}>{emailActive ? 'Aktif' : 'Belum diisi'}</span>
                                        </span>
                                    </div>
                                </li>
                            </ul>
                        </CardBody>
                    </Card>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button variant="secondary" onClick={() => form.reset()} disabled={!form.isDirty || form.processing}>
                            Batalkan perubahan
                        </Button>
                        <Button type="submit" variant="dark" loading={form.processing}>
                            Simpan tautan
                        </Button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
