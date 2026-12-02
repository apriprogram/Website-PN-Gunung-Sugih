import { ExternalLink, Eye, Pencil, ShieldCheck } from 'lucide-react';

import type { IntegrityZoneRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { HtmlContent } from '@/components/ui/html-content';
import { IconButton } from '@/components/ui/icon-button';
import { Modal } from '@/components/ui/modal';
import { useJsonResource } from '@/hooks/use-json-resource';
import AdminLayout from '@/layouts/admin-layout';
import type { PageProps } from '@/types';

interface Props {
    zones: IntegrityZoneRow[];
    publicUrl: string;
}

export default function IntegrityZoneIndex({ zones, publicUrl }: PageProps<Props>) {
    const viewer = useJsonResource<IntegrityZoneRow>();

    return (
        <AdminLayout title="Zona Integritas" breadcrumbs={[{ label: 'Zona Integritas' }]}>
            <PageHeader
                title="Zona Integritas"
                description="Isi tiap area pembangunan Zona Integritas yang tampil di halaman Reformasi Birokrasi. Area bersifat tetap: hanya dapat diubah."
                actions={
                    <Button variant="secondary" href={publicUrl} external icon={<ExternalLink className="size-4" />}>
                        Lihat di website
                    </Button>
                }
            />

            {zones.length === 0 ? (
                <div className="card">
                    <EmptyState icon={<ShieldCheck />} title="Data area belum tersedia" />
                </div>
            ) : (
                <ul className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
                    {zones.map((zone, index) => (
                        <li key={zone.id} className="card flex flex-col gap-4 p-5">
                            <div className="flex items-start justify-between gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-sm font-semibold text-gold tabular-nums">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <div className="-mr-1 flex items-center gap-1">
                                    <IconButton label={`Lihat ${zone.name}`} icon={<Eye />} onClick={() => viewer.open(route('admin.integrity-zones.show', zone.id), zone)} />
                                    <IconButton label={`Ubah ${zone.name}`} icon={<Pencil />} tone="primary" href={route('admin.integrity-zones.edit', zone.id)} />
                                </div>
                            </div>
                            <div className="min-w-0">
                                <h2 className="font-display text-[15px] font-semibold tracking-tight text-fg">{zone.name}</h2>
                                <p className="mt-1 line-clamp-3 text-[13px] text-muted">{zone.excerpt || 'Belum ada deskripsi.'}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <Modal
                open={viewer.isOpen}
                onClose={viewer.close}
                title={viewer.data?.name ?? 'Detail area'}
                description="Zona Integritas"
                size="lg"
                footer={
                    viewer.data && (
                        <>
                            <Button variant="secondary" onClick={viewer.close}>
                                Tutup
                            </Button>
                            <Button variant="dark" href={route('admin.integrity-zones.edit', viewer.data.id)} icon={<Pencil className="size-4" />}>
                                Ubah
                            </Button>
                        </>
                    )
                }
            >
                {viewer.error && <p className="text-sm text-danger">{viewer.error}</p>}
                {viewer.data &&
                    (viewer.data.description ? (
                        <HtmlContent html={viewer.data.description} />
                    ) : (
                        <p className="text-sm text-subtle">{viewer.loading ? 'Memuat…' : 'Belum ada deskripsi.'}</p>
                    ))}
            </Modal>
        </AdminLayout>
    );
}
