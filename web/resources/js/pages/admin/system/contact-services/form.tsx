import { useForm } from '@inertiajs/react';
import { MessageCircle } from 'lucide-react';
import type { FormEvent } from 'react';

import type { ContactServiceRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import type { PageProps } from '@/types';

interface Props {
    service: ContactServiceRow | null;
}

/** Sama dengan ContactService::whatsappNumber(): buang non-angka, 08xx → 628xx. */
function toWhatsapp(phone: string): string | null {
    const digits = phone.replace(/\D+/g, '');
    if (digits === '') return null;
    return digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
}

/** Tambah & ubah layanan kontak: `service === null` berarti tambah. */
export default function ContactServiceForm({ service }: PageProps<Props>) {
    const isEdit = service !== null;
    const form = useForm({
        name: service?.name ?? '',
        desc: service?.description ?? '',
        phone: service?.phone ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (isEdit) {
            form.put(route('admin.contact-services.update', service.id));
        } else {
            form.post(route('admin.contact-services.store'));
        }
    };

    const title = isEdit ? 'Ubah layanan kontak' : 'Tambah layanan kontak';
    const whatsapp = toWhatsapp(form.data.phone);

    return (
        <AdminLayout
            title={title}
            breadcrumbs={[{ label: 'Layanan Kontak', href: route('admin.contact-services.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}
        >
            <PageHeader title={title} description="Nomor disimpan tanpa spasi. Nomor berawalan 0 otomatis dibuatkan tautan WhatsApp +62." />

            <form onSubmit={submit} className="mx-auto flex max-w-2xl flex-col gap-5" noValidate>
                <Card>
                    <CardBody className="flex flex-col gap-5">
                        <Field label="Nama layanan" error={form.errors.name} required>
                            {(field) => (
                                <Input {...field} maxLength={255} placeholder="Contoh: Layanan Pengaduan" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                            )}
                        </Field>
                        <Field label="Deskripsi" error={form.errors.desc} hint="Opsional, maksimal 255 karakter.">
                            {(field) => <Textarea {...field} rows={3} maxLength={255} value={form.data.desc} onChange={(e) => form.setData('desc', e.target.value)} />}
                        </Field>
                        <Field label="Nomor telepon" error={form.errors.phone} hint="Hanya angka, boleh diawali +. Contoh: 082181361433" required>
                            {(field) => (
                                <Input
                                    {...field}
                                    type="tel"
                                    inputMode="tel"
                                    autoComplete="off"
                                    maxLength={30}
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                />
                            )}
                        </Field>
                        {whatsapp && (
                            <div className="flex items-center gap-3 rounded-2xl bg-success-soft px-4 py-3 text-[13px] text-success">
                                <MessageCircle className="size-4 shrink-0" aria-hidden />
                                <span className="min-w-0 truncate">
                                    Tautan WhatsApp: <span className="font-mono font-semibold">wa.me/{whatsapp}</span>
                                </span>
                            </div>
                        )}
                    </CardBody>
                </Card>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button variant="secondary" href={route('admin.contact-services.index')}>
                        Batal
                    </Button>
                    <Button type="submit" variant="dark" loading={form.processing}>
                        {isEdit ? 'Simpan perubahan' : 'Simpan layanan'}
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
