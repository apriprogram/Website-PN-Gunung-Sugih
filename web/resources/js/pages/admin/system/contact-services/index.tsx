import { Eye, MessageCircle, Pencil, Phone, PhoneCall, Plus, Search, Trash2 } from 'lucide-react';

import type { ContactServiceRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeleteConfirm } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
import { DetailList } from '@/components/ui/detail-list';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Pagination } from '@/components/ui/pagination';
import { useJsonResource } from '@/hooks/use-json-resource';
import { useQueryFilters } from '@/hooks/use-query-filters';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatDateTime } from '@/lib/format';
import type { PageProps, Paginated } from '@/types';

interface Props {
    services: Paginated<ContactServiceRow>;
    filters: { q: string };
}

export default function ContactServiceIndex({ services, filters: initialFilters }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.contact-services.index'), initialFilters);
    const viewer = useJsonResource<ContactServiceRow>();
    const del = useDeleteConfirm();

    return (
        <AdminLayout title="Layanan Kontak" breadcrumbs={[{ label: 'Layanan Kontak' }]}>
            <PageHeader
                title="Layanan Kontak"
                description="Nomor layanan pengaduan dan WhatsApp yang ditampilkan di website untuk masyarakat."
                actions={
                    <Button variant="dark" href={route('admin.contact-services.create')} icon={<Plus className="size-4" />}>
                        Tambah layanan
                    </Button>
                }
            />

            <Card>
                <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <Input
                        type="search"
                        aria-label="Cari layanan kontak"
                        placeholder="Cari nama, deskripsi, atau nomor…"
                        leading={<Search />}
                        className="w-full sm:max-w-sm"
                        value={filters.q}
                        onChange={(event) => setFilter('q', event.target.value, true)}
                    />
                </div>

                <div className="py-2">
                    <DataTable
                        rows={services.data}
                        rowKey={(row) => row.id}
                        empty={<EmptyState icon={<PhoneCall />} title="Belum ada layanan kontak" description="Tambahkan nomor layanan pengaduan atau WhatsApp." />}
                        columns={[
                            {
                                key: 'name',
                                header: 'Layanan',
                                cell: (row) => (
                                    <div className="min-w-0">
                                        <p className="font-medium">{row.name}</p>
                                        {row.description && <p className="line-clamp-1 text-[13px] text-muted">{row.description}</p>}
                                    </div>
                                ),
                            },
                            {
                                key: 'phone',
                                header: 'Nomor',
                                cell: (row) => <span className="font-mono text-[13px] tabular-nums">{row.phone ?? '-'}</span>,
                            },
                            {
                                key: 'whatsapp',
                                header: 'WhatsApp',
                                cell: (row) =>
                                    row.whatsappUrl ? (
                                        <a
                                            href={row.whatsappUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-success hover:underline"
                                        >
                                            <MessageCircle className="size-4" aria-hidden />
                                            wa.me/{row.whatsappNumber}
                                        </a>
                                    ) : (
                                        <span className="text-subtle">-</span>
                                    ),
                            },
                            { key: 'lastUpdate', header: 'Diperbarui', hideOnMobile: true, cell: (row) => <span className="whitespace-nowrap text-muted">{formatDate(row.lastUpdate)}</span> },
                        ]}
                        actions={(row) => (
                            <>
                                <IconButton label="Lihat data" icon={<Eye />} onClick={() => viewer.open(route('admin.contact-services.show', row.id), row)} />
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" href={route('admin.contact-services.edit', row.id)} />
                                <IconButton label="Hapus" icon={<Trash2 />} tone="danger" onClick={() => del.ask(route('admin.contact-services.destroy', row.id), row.name)} />
                            </>
                        )}
                    />
                </div>

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={services.meta} />
                </div>
            </Card>

            <Modal
                open={viewer.isOpen}
                onClose={viewer.close}
                title="Detail layanan kontak"
                footer={
                    viewer.data && (
                        <>
                            <Button variant="secondary" onClick={viewer.close}>
                                Tutup
                            </Button>
                            <Button variant="dark" href={route('admin.contact-services.edit', viewer.data.id)} icon={<Pencil className="size-4" />}>
                                Ubah
                            </Button>
                        </>
                    )
                }
            >
                {viewer.error && <p className="text-sm text-danger">{viewer.error}</p>}
                {viewer.data && (
                    <div className="flex flex-col gap-5">
                        <DetailList
                            items={[
                                { label: 'Nama layanan', value: viewer.data.name, full: true },
                                { label: 'Deskripsi', value: viewer.data.description, full: true },
                                { label: 'Nomor telepon', value: viewer.data.phone && <span className="font-mono tabular-nums">{viewer.data.phone}</span> },
                                { label: 'Nomor WhatsApp', value: viewer.data.whatsappNumber && <span className="font-mono tabular-nums">+{viewer.data.whatsappNumber}</span> },
                                { label: 'Ditambahkan', value: formatDateTime(viewer.data.datePost) },
                                { label: 'Diperbarui', value: formatDateTime(viewer.data.lastUpdate) },
                            ]}
                        />
                        {(viewer.data.whatsappUrl || viewer.data.telUrl) && (
                            <div className="grid grid-cols-2 gap-2 sm:flex">
                                {viewer.data.whatsappUrl && (
                                    <Button variant="secondary" size="sm" href={viewer.data.whatsappUrl} external icon={<MessageCircle className="size-4" />}>
                                        Buka WhatsApp
                                    </Button>
                                )}
                                {viewer.data.telUrl && (
                                    <Button variant="secondary" size="sm" href={viewer.data.telUrl} external icon={<Phone className="size-4" />}>
                                        Telepon
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {del.dialog}
        </AdminLayout>
    );
}
