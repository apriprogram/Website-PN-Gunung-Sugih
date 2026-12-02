import { Eye, FileText, Paperclip, Pencil, Plus, Trash2 } from 'lucide-react';

import { usePageDelete } from '@/components/admin/content/page-delete-dialog';
import { MenuBadges, PageDetailModal } from '@/components/admin/content/page-detail-modal';
import { StatusToggleButton } from '@/components/admin/content/status-toggle-button';
import { TableToolbar } from '@/components/admin/content/table-toolbar';
import { Thumbnail } from '@/components/admin/content/thumbnail';
import type { PageRow } from '@/components/admin/content/types';
import { PageHeader } from '@/components/admin/page-header';
import { PublishBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { Pagination } from '@/components/ui/pagination';
import { Segmented } from '@/components/ui/segmented';
import { useJsonResource } from '@/hooks/use-json-resource';
import { useQueryFilters } from '@/hooks/use-query-filters';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatNumber } from '@/lib/format';
import type { Option, PageProps, Paginated } from '@/types';

interface Props {
    pages: Paginated<PageRow>;
    filters: { q: string; status: string; sort: string; per_page: string };
    sortOptions: Option<string>[];
    perPageOptions: number[];
    counts: { all: number; '1': number; '0': number };
}

export default function PageIndex({ pages, filters: initialFilters, sortOptions, perPageOptions, counts }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.pages.index'), initialFilters);
    const viewer = useJsonResource<PageRow>();
    const del = usePageDelete();

    return (
        <AdminLayout title="Halaman" breadcrumbs={[{ label: 'Halaman' }]}>
            <PageHeader
                title="Halaman"
                description="Halaman statis website (profil, layanan, transparansi) yang ditautkan dari menu navigasi."
                actions={
                    <Button variant="dark" href={route('admin.pages.create')} icon={<Plus className="size-4" />}>
                        Tambah halaman
                    </Button>
                }
            />

            <Segmented
                label="Filter status"
                className="mb-5"
                value={filters.status}
                onChange={(value) => setFilter('status', value)}
                items={[
                    { value: '', label: 'Semua', count: counts.all },
                    { value: '1', label: 'Terbit', count: counts['1'] },
                    { value: '0', label: 'Draf', count: counts['0'] },
                ]}
            />

            <Card>
                <TableToolbar
                    search={filters.q}
                    onSearch={(value) => setFilter('q', value, true)}
                    searchLabel="Cari halaman"
                    searchPlaceholder="Cari judul atau isi halaman…"
                    sort={filters.sort}
                    onSort={(value) => setFilter('sort', value)}
                    sortOptions={sortOptions}
                    perPage={filters.per_page}
                    onPerPage={(value) => setFilter('per_page', value)}
                    perPageOptions={perPageOptions}
                />

                <div className="relative overflow-x-auto py-2">
                    <DataTable
                        startNumber={pages.meta.from}
                        rows={pages.data}
                        rowKey={(row) => row.id}
                        empty={
                            <EmptyState
                                icon={<FileText />}
                                title={filters.q ? 'Tidak ada yang cocok' : 'Belum ada halaman'}
                                description={filters.q ? 'Ubah kata kunci pencarian.' : 'Tambahkan halaman lalu tautkan dari menu navigasi.'}
                            />
                        }
                        columns={[
                            {
                                key: 'title',
                                header: 'Judul',
                                className: 'min-w-56',
                                cell: (row) => (
                                    <div className="flex min-w-0 items-center gap-3">
                                        <Thumbnail src={row.thumbnailUrl} className="aspect-[4/3] w-16" />
                                        <div className="min-w-0">
                                            <p className="line-clamp-2 font-medium">{row.title}</p>
                                            {(row.filesCount ?? 0) > 0 && (
                                                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted">
                                                    <Paperclip className="size-3" aria-hidden /> {row.filesCount} lampiran
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ),
                            },
                            { key: 'menus', header: 'Menu', className: 'max-w-44', cell: (row) => <MenuBadges menus={row.menus ?? []} /> },
                            { key: 'hits', header: 'Dilihat', align: 'right', className: 'max-xl:hidden', cell: (row) => <span className="tabular-nums">{formatNumber(row.hits)}</span> },
                            { key: 'status', header: 'Status', cell: (row) => <PublishBadge status={row.status} /> },
                            {
                                key: 'updated',
                                header: 'Diubah',
                                className: 'max-xl:hidden',
                                cell: (row) => <span className="whitespace-nowrap text-muted">{formatDate(row.lastUpdate ?? row.datePost)}</span>,
                            },
                        ]}
                        actions={(row) => (
                            <>
                                <IconButton label="Lihat data" icon={<Eye />} onClick={() => viewer.open(route('admin.pages.show', row.id), row)} />
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" href={route('admin.pages.edit', row.id)} />
                                <StatusToggleButton url={route('admin.pages.status', row.id)} status={row.status} />
                                <IconButton label="Hapus" icon={<Trash2 />} tone="danger" onClick={() => del.ask(row)} />
                            </>
                        )}
                    />
                </div>

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={pages.meta} />
                </div>
            </Card>

            <PageDetailModal open={viewer.isOpen} onClose={viewer.close} data={viewer.data} loading={viewer.loading} error={viewer.error} />

            {del.dialog}
        </AdminLayout>
    );
}
