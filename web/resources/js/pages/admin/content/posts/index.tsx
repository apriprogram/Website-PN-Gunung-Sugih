import { Eye, Newspaper, Pencil, Plus, Trash2 } from 'lucide-react';

import { PostDetailModal } from '@/components/admin/content/post-detail-modal';
import { formatCalendarDate } from '@/components/admin/content/dates';
import { StatusToggleButton } from '@/components/admin/content/status-toggle-button';
import { TableToolbar } from '@/components/admin/content/table-toolbar';
import { Thumbnail } from '@/components/admin/content/thumbnail';
import type { PostRow } from '@/components/admin/content/types';
import { PageHeader } from '@/components/admin/page-header';
import { Badge, PublishBadge } from '@/components/ui/badge';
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

interface Props {
    posts: Paginated<PostRow>;
    filters: { q: string; category: string; status: string; sort: string; per_page: string };
    categoryOptions: Option<number>[];
    statusOptions: Option<number>[];
    sortOptions: Option<string>[];
    perPageOptions: number[];
    counts: Record<string, number>;
}

export default function PostIndex({ posts, filters: initialFilters, categoryOptions, statusOptions, sortOptions, perPageOptions, counts }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.posts.index'), initialFilters);
    const viewer = useJsonResource<PostRow>();
    const del = useDeleteConfirm();
    const filtered = filters.q !== '' || filters.status !== '';

    return (
        <AdminLayout title="Berita & Artikel" breadcrumbs={[{ label: 'Berita & Artikel' }]}>
            <PageHeader
                title="Berita & Artikel"
                description="Berita kegiatan dan artikel Pengadilan Negeri Gunung Sugih yang tampil di website."
                actions={
                    <Button variant="dark" href={route('admin.posts.create')} icon={<Plus className="size-4" />}>
                        Tulis berita
                    </Button>
                }
            />

            <Segmented
                label="Filter kategori"
                className="mb-5"
                value={filters.category}
                onChange={(value) => setFilter('category', value)}
                items={[
                    { value: '', label: 'Semua', count: counts.all ?? 0 },
                    ...categoryOptions.map((option) => ({ value: String(option.value), label: option.label, count: counts[String(option.value)] ?? 0 })),
                ]}
            />

            <Card>
                <TableToolbar
                    search={filters.q}
                    onSearch={(value) => setFilter('q', value, true)}
                    searchLabel="Cari berita atau artikel"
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
                        startNumber={posts.meta.from}
                        rows={posts.data}
                        rowKey={(row) => row.id}
                        empty={
                            <EmptyState
                                icon={<Newspaper />}
                                title={filtered ? 'Tidak ada yang cocok' : 'Belum ada berita'}
                                description={filtered ? 'Ubah kata kunci atau filter status.' : 'Tulis berita atau artikel pertama.'}
                            />
                        }
                        columns={[
                            {
                                key: 'title',
                                header: 'Judul',
                                className: 'min-w-52',
                                cell: (row) => (
                                    <div className="flex min-w-0 items-center gap-3">
                                        <Thumbnail src={row.imageUrl} className="aspect-[4/3] w-16" />
                                        <div className="min-w-0">
                                            <p className="line-clamp-2 font-medium">{row.title}</p>
                                            <p className="mt-0.5 flex min-w-0 items-center gap-2 text-[11px] text-subtle">
                                                <span className="hidden shrink-0 font-semibold md:inline xl:hidden">{row.categoryLabel}</span>
                                                {row.slug && <span className="line-clamp-1 font-display break-all max-xl:md:hidden">{row.slug}</span>}
                                            </p>
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'category',
                                header: 'Kategori',
                                className: 'max-xl:hidden',
                                cell: (row) => <Badge tone={row.category === 1 ? 'gold' : 'primary'}>{row.categoryLabel}</Badge>,
                            },
                            { key: 'date', header: 'Tayang', cell: (row) => <span className="whitespace-nowrap text-muted">{formatCalendarDate(row.datePostDate)}</span> },
                            { key: 'hits', header: 'Dilihat', align: 'right', className: 'max-xl:hidden', cell: (row) => <span className="tabular-nums">{formatNumber(row.hits)}</span> },
                            { key: 'status', header: 'Status', cell: (row) => <PublishBadge status={row.status} /> },
                        ]}
                        actions={(row) => (
                            <>
                                <IconButton label="Lihat data" icon={<Eye />} onClick={() => viewer.open(route('admin.posts.show', row.id), row)} />
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" href={route('admin.posts.edit', row.id)} />
                                <StatusToggleButton url={route('admin.posts.status', row.id)} status={row.status} />
                                <IconButton label="Hapus" icon={<Trash2 />} tone="danger" onClick={() => del.ask(route('admin.posts.destroy', row.id), row.title)} />
                            </>
                        )}
                    />
                </div>

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={posts.meta} />
                </div>
            </Card>

            <PostDetailModal
                open={viewer.isOpen}
                onClose={viewer.close}
                data={viewer.data}
                loading={viewer.loading}
                error={viewer.error}
                title="Detail berita"
                editHref={(id) => route('admin.posts.edit', id)}
            />

            {del.dialog}
        </AdminLayout>
    );
}
