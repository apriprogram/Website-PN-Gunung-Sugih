import { Eye, Pencil, PlaySquare, Plus, Search, Trash2 } from 'lucide-react';

import { PageHeader } from '@/components/admin/page-header';
import { Badge } from '@/components/ui/badge';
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
import { Segmented } from '@/components/ui/segmented';
import { useJsonResource } from '@/hooks/use-json-resource';
import { useQueryFilters } from '@/hooks/use-query-filters';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatNumber } from '@/lib/format';
import type { Option, PageProps, Paginated } from '@/types';

/** Bentuk data dari App\Http\Resources\Admin\VideoResource. */
export interface VideoRow {
    id: number;
    title: string;
    content: string | null;
    source: string | null;
    youtubeId: string;
    thumbnail: string | null;
    watchUrl: string | null;
    status: 'Show' | 'Hide';
    statusLabel: string | null;
    hits: number;
    date: string | null;
}

interface Props {
    videos: Paginated<VideoRow>;
    filters: { q: string; status: string };
    statusOptions: Option<string>[];
    counts: { all: number; Show: number; Hide: number };
}

export default function VideoIndex({ videos, filters: initialFilters, counts }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.videos.index'), initialFilters);
    const viewer = useJsonResource<VideoRow>();
    const del = useDeleteConfirm();

    return (
        <AdminLayout title="Video" breadcrumbs={[{ label: 'Video' }]}>
            <PageHeader
                title="Video"
                description="Video YouTube resmi yang tampil di beranda dan halaman Video website."
                actions={
                    <Button variant="dark" href={route('admin.videos.create')} icon={<Plus className="size-4" />}>
                        Tambah video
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
                    { value: 'Show', label: 'Tampil', count: counts.Show },
                    { value: 'Hide', label: 'Disembunyikan', count: counts.Hide },
                ]}
            />

            <Card>
                <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <Input
                        type="search"
                        aria-label="Cari video"
                        placeholder="Cari judul video…"
                        leading={<Search />}
                        className="w-full sm:max-w-sm"
                        value={filters.q}
                        onChange={(event) => setFilter('q', event.target.value, true)}
                    />
                </div>

                <div className="py-2">
                    <DataTable
                        rows={videos.data}
                        rowKey={(row) => row.id}
                        empty={<EmptyState icon={<PlaySquare />} title="Belum ada video" description="Tambahkan video YouTube resmi pengadilan." />}
                        columns={[
                            {
                                key: 'title',
                                header: 'Video',
                                cell: (row) => (
                                    <div className="flex min-w-0 items-center gap-3">
                                        {row.thumbnail && <img src={row.thumbnail} alt="" loading="lazy" className="aspect-video w-24 shrink-0 rounded-lg object-cover" />}
                                        <div className="min-w-0">
                                            <p className="line-clamp-2 font-medium">{row.title}</p>
                                            <p className="font-mono text-[11px] text-subtle">{row.youtubeId}</p>
                                        </div>
                                    </div>
                                ),
                            },
                            { key: 'date', header: 'Tanggal', cell: (row) => <span className="text-muted">{formatDate(row.date)}</span> },
                            { key: 'hits', header: 'Dilihat', align: 'right', cell: (row) => <span className="tabular-nums">{formatNumber(row.hits)}</span> },
                            {
                                key: 'status',
                                header: 'Status',
                                cell: (row) => (
                                    <Badge tone={row.status === 'Show' ? 'success' : 'neutral'} dot>
                                        {row.statusLabel}
                                    </Badge>
                                ),
                            },
                        ]}
                        actions={(row) => (
                            <>
                                <IconButton label="Lihat data" icon={<Eye />} onClick={() => viewer.open(route('admin.videos.show', row.id), row)} />
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" href={route('admin.videos.edit', row.id)} />
                                <IconButton label="Hapus" icon={<Trash2 />} tone="danger" onClick={() => del.ask(route('admin.videos.destroy', row.id), row.title)} />
                            </>
                        )}
                    />
                </div>

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={videos.meta} />
                </div>
            </Card>

            <Modal
                open={viewer.isOpen}
                onClose={viewer.close}
                title="Detail video"
                size="lg"
                footer={
                    viewer.data && (
                        <>
                            <Button variant="secondary" onClick={viewer.close}>
                                Tutup
                            </Button>
                            <Button variant="dark" href={route('admin.videos.edit', viewer.data.id)} icon={<Pencil className="size-4" />}>
                                Ubah
                            </Button>
                        </>
                    )
                }
            >
                {viewer.error && <p className="text-sm text-danger">{viewer.error}</p>}
                {viewer.data && (
                    <div className="flex flex-col gap-5">
                        {viewer.data.youtubeId && (
                            <iframe
                                title={viewer.data.title}
                                src={`https://www.youtube-nocookie.com/embed/${viewer.data.youtubeId}`}
                                className="aspect-video w-full rounded-2xl bg-ink"
                                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        )}
                        <DetailList
                            items={[
                                { label: 'Judul', value: viewer.data.title, full: true },
                                { label: 'ID YouTube', value: <span className="font-mono">{viewer.data.youtubeId}</span> },
                                { label: 'Status', value: viewer.data.statusLabel },
                                { label: 'Tanggal', value: formatDate(viewer.data.date) },
                                { label: 'Dilihat', value: formatNumber(viewer.data.hits) },
                                { label: 'Deskripsi', value: viewer.data.content, full: true },
                            ]}
                        />
                    </div>
                )}
            </Modal>

            {del.dialog}
        </AdminLayout>
    );
}
