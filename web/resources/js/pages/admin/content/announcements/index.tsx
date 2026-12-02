import { Eye, Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';

import { PostDetailModal } from '@/components/admin/content/post-detail-modal';
import { formatCalendarDate } from '@/components/admin/content/dates';
import { StatusToggleButton } from '@/components/admin/content/status-toggle-button';
import { TableToolbar } from '@/components/admin/content/table-toolbar';
import { FileTypeIcon, Thumbnail } from '@/components/admin/content/thumbnail';
import type { AnnouncementRow } from '@/components/admin/content/types';
import { PageHeader } from '@/components/admin/page-header';
import { PublishBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeleteConfirm } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { Pagination } from '@/components/ui/pagination';
import { Segmented } from '@/components/ui/segmented';
import { useJsonResource } from '@/hooks/use-json-resource';
import { useQueryFilters } from '@/hooks/use-query-filters';
import AdminLayout from '@/layouts/admin-layout';
import { formatNumber } from '@/lib/format';
import type { Option, PageProps, Paginated } from '@/types';

/** Nilai filter untuk data lama tanpa kategori (AnnouncementController::NO_CATEGORY). */
const NO_CATEGORY = 'none';

interface Props {
    announcements: Paginated<AnnouncementRow>;
    filters: { q: string; category: string; status: string; sort: string; per_page: string };
    categoryOptions: Option<number>[];
    statusOptions: Option<number>[];
    sortOptions: Option<string>[];
    perPageOptions: number[];
    counts: Record<string, number>;
}

export default function AnnouncementIndex({ announcements, filters: initialFilters, categoryOptions, statusOptions, sortOptions, perPageOptions, counts }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.announcements.index'), initialFilters);
    const viewer = useJsonResource<AnnouncementRow>();
    const del = useDeleteConfirm();
    const filtered = filters.q !== '' || filters.status !== '';

    // Tab hanya untuk kategori yang berisi data (atau sedang dipilih) agar tidak terlalu panjang.
    const tabs = [
        { value: '', label: 'Semua', count: counts.all ?? 0 },
        ...categoryOptions.map((option) => ({ value: String(option.value), label: option.label, count: counts[String(option.value)] ?? 0 })),
        { value: NO_CATEGORY, label: 'Tanpa kategori', count: counts[NO_CATEGORY] ?? 0 },
    ].filter((tab) => tab.value === '' || tab.count > 0 || tab.value === filters.category);

    return (
        <AdminLayout title="Pengumuman" breadcrumbs={[{ label: 'Pengumuman' }]}>
            <PageHeader
                title="Pengumuman"
                description="Lelang, panggilan, penerimaan pegawai, dan pengumuman resmi lainnya beserta lampirannya."
                actions={
                    <Button variant="dark" href={route('admin.announcements.create')} icon={<Plus className="size-4" />}>
                        Buat pengumuman
                    </Button>
                }
            />

            <Segmented label="Filter kategori" className="mb-5" value={filters.category} onChange={(value) => setFilter('category', value)} items={tabs} />

            <Card>
                <TableToolbar
                    search={filters.q}
                    onSearch={(value) => setFilter('q', value, true)}
                    searchLabel="Cari pengumuman"
                    searchPlaceholder="Cari judul atau isi…"
                    status={filters.status}
                    onStatus={(value) => setFilter('status', value)}
                    statusOptions={statusOptions}
                    sort={filters.sort}
                    onSort={(value) => setFilter('sort', value)}
                    sortOptions={sortOptions}
                    perPage={filters.per_page}
                    onPerPage={(value) => setFilter('per_page', value)}
                    perPageOptions={perPageOptions}
                />

                <div className="relative overflow-x-auto py-2">
                    <DataTable
                        startNumber={announcements.meta.from}
                        rows={announcements.data}
                        rowKey={(row) => row.id}
                        empty={
                            <EmptyState
                                icon={<Megaphone />}
                                title={filtered ? 'Tidak ada yang cocok' : 'Belum ada pengumuman'}
                                description={filtered ? 'Ubah kata kunci atau filter status.' : 'Buat pengumuman pertama untuk kategori ini.'}
                            />
                        }
                        columns={[
                            {
                                key: 'title',
                                header: 'Judul',
                                className: 'min-w-52',
                                cell: (row) => (
                                    <div className="flex min-w-0 items-center gap-3">
                                    <Thumbnail
                                        src={row.thumbnailUrl}
                                        className="aspect-[4/3] w-16"
                                        fallback={row.attachment ? <FileTypeIcon extension={row.attachmentExtension} /> : undefined}
                                    />
                                    <div className="min-w-0">
                                        <p className="line-clamp-2 font-medium">{row.title}</p>
                                        <p className="mt-0.5 flex min-w-0 items-center gap-2 text-[11px] text-subtle">
                                            {row.attachment && (
                                                <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary uppercase" title={`Lampiran: ${row.attachment}`}>
                                                    <FileTypeIcon extension={row.attachmentExtension} className="size-3.5" />
                                                    {row.attachmentExtension}
                                                </span>
                                            )}
                                            <span className="hidden shrink-0 md:inline xl:hidden">{row.categoryLabel}</span>
                                            {row.slug && <span className="line-clamp-1 font-display break-all max-xl:md:hidden">{row.slug}</span>}
                                        </p>
                                    </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'category',
                                header: 'Kategori',
                                className: 'max-w-44 max-xl:hidden',
                                cell: (row) => <span className={row.category === null ? 'text-[13px] text-subtle' : 'line-clamp-2 text-[13px] text-fg'}>{row.categoryLabel}</span>,
                            },
                            { key: 'date', header: 'Tayang', cell: (row) => <span className="whitespace-nowrap text-muted">{formatCalendarDate(row.datePostDate)}</span> },
                            { key: 'hits', header: 'Dilihat', align: 'right', className: 'max-xl:hidden', cell: (row) => <span className="tabular-nums">{formatNumber(row.hits)}</span> },
                            { key: 'status', header: 'Status', cell: (row) => <PublishBadge status={row.status} /> },
                        ]}
                        actions={(row) => (
                            <>
                                <IconButton label="Lihat data" icon={<Eye />} onClick={() => viewer.open(route('admin.announcements.show', row.id), row)} />
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" href={route('admin.announcements.edit', row.id)} />
                                <StatusToggleButton url={route('admin.announcements.status', row.id)} status={row.status} />
                                <IconButton
                                    label="Hapus"
                                    icon={<Trash2 />}
                                    tone="danger"
                                    onClick={() => del.ask(route('admin.announcements.destroy', row.id), row.title)}
                                />
                            </>
                        )}
                    />
                </div>

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={announcements.meta} />
                </div>
            </Card>

            <PostDetailModal
                open={viewer.isOpen}
                onClose={viewer.close}
                data={viewer.data}
                loading={viewer.loading}
                error={viewer.error}
                title="Detail pengumuman"
                editHref={(id) => route('admin.announcements.edit', id)}
            />

            {del.dialog}
        </AdminLayout>
    );
}
