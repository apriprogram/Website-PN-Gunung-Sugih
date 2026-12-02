import { Eye, Images, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Lightbox } from '@/components/admin/media/lightbox';
import { MediaImage } from '@/components/admin/media/media-image';
import type { AlbumRow } from '@/components/admin/media/types';
import { PageHeader } from '@/components/admin/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeleteConfirm } from '@/components/ui/confirm-dialog';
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
import { formatNumber } from '@/lib/format';
import type { PageProps, Paginated } from '@/types';

interface Props {
    albums: Paginated<AlbumRow>;
    filters: { q: string; status: string };
    counts: { all: number; 1: number; 0: number };
}

export default function AlbumIndex({ albums, filters: initialFilters, counts }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.albums.index'), initialFilters);
    const viewer = useJsonResource<AlbumRow>();
    const del = useDeleteConfirm();
    const [previewIndex, setPreviewIndex] = useState<number | null>(null);

    const previewItems = viewer.data?.items ?? [];

    return (
        <AdminLayout title="Galeri Foto" breadcrumbs={[{ label: 'Galeri Foto' }]}>
            <PageHeader
                title="Galeri Foto"
                description="Album foto kegiatan, brosur, dan informasi bergambar. Posisi menentukan tempat album tampil di website."
                actions={
                    <Button variant="dark" href={route('admin.albums.create')} icon={<Plus className="size-4" />}>
                        Tambah album
                    </Button>
                }
            />

            <Segmented
                label="Filter status album"
                className="mb-5"
                value={filters.status}
                onChange={(value) => setFilter('status', value)}
                items={[
                    { value: '', label: 'Semua', count: counts.all },
                    { value: '1', label: 'Tampil', count: counts[1] },
                    { value: '0', label: 'Disembunyikan', count: counts[0] },
                ]}
            />

            <Card>
                <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <Input
                        type="search"
                        aria-label="Cari album"
                        placeholder="Cari nama album…"
                        leading={<Search />}
                        className="w-full sm:max-w-sm"
                        value={filters.q}
                        onChange={(event) => setFilter('q', event.target.value, true)}
                    />
                </div>

                {albums.data.length === 0 ? (
                    <EmptyState icon={<Images />} title="Belum ada album" description="Tidak ada album yang cocok dengan filter ini." />
                ) : (
                    <ul className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3 2xl:grid-cols-4">
                        {albums.data.map((album) => (
                            <li key={album.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl ring-1 ring-line ring-inset">
                                <button
                                    type="button"
                                    className="relative block text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                                    onClick={() => viewer.open(route('admin.albums.show', album.id), album)}
                                    aria-label={`Lihat album ${album.name}`}
                                >
                                    <MediaImage
                                        src={album.coverUrl}
                                        alt=""
                                        className="aspect-[4/3] w-full"
                                        fallbackIcon={<Images aria-hidden />}
                                        fallbackLabel={album.coverUrl ? 'File sampul tidak ditemukan' : 'Belum ada foto'}
                                    />
                                    <span className="absolute right-3 bottom-3 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-semibold text-white tabular-nums">
                                        {formatNumber(album.itemsCount ?? 0)} foto
                                    </span>
                                </button>
                                <div className="flex flex-1 flex-col gap-2.5 p-4">
                                    <h2 className="line-clamp-2 text-sm leading-snug font-semibold text-fg">{album.name}</h2>
                                    <div className="flex flex-wrap gap-1.5">
                                        <Badge tone={album.visible ? 'success' : 'neutral'} dot>
                                            {album.visible ? 'Tampil' : 'Disembunyikan'}
                                        </Badge>
                                        <Badge tone={album.position === '0' ? 'neutral' : 'gold'}>{album.positionLabel}</Badge>
                                    </div>
                                    <div className="mt-auto flex items-center justify-end gap-1 border-t border-line pt-2.5">
                                        <IconButton label="Lihat data" icon={<Eye />} size="md" onClick={() => viewer.open(route('admin.albums.show', album.id), album)} />
                                        <IconButton label="Ubah & kelola foto" icon={<Pencil />} size="md" tone="primary" href={route('admin.albums.edit', album.id)} />
                                        <IconButton
                                            label="Hapus"
                                            icon={<Trash2 />}
                                            size="md"
                                            tone="danger"
                                            onClick={() => del.ask(route('admin.albums.destroy', album.id), `${album.name} beserta ${formatNumber(album.itemsCount ?? 0)} foto di dalamnya`)}
                                        />
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={albums.meta} />
                </div>
            </Card>

            <Modal
                open={viewer.isOpen}
                onClose={viewer.close}
                title="Detail album"
                size="lg"
                footer={
                    viewer.data && (
                        <>
                            <Button variant="secondary" onClick={viewer.close}>
                                Tutup
                            </Button>
                            <Button variant="dark" href={route('admin.albums.edit', viewer.data.id)} icon={<Pencil className="size-4" />}>
                                Ubah & kelola foto
                            </Button>
                        </>
                    )
                }
            >
                {viewer.error && <p className="text-sm text-danger">{viewer.error}</p>}
                {viewer.data && (
                    <div className="flex flex-col gap-6">
                        <DetailList
                            items={[
                                { label: 'Nama album', value: viewer.data.name, full: true },
                                {
                                    label: 'Status',
                                    value: (
                                        <Badge tone={viewer.data.visible ? 'success' : 'neutral'} dot>
                                            {viewer.data.visible ? 'Tampil' : 'Disembunyikan'}
                                        </Badge>
                                    ),
                                },
                                { label: 'Jumlah foto', value: formatNumber(viewer.data.itemsCount ?? 0) },
                                { label: 'Posisi', value: viewer.data.positionLabel },
                                { label: 'Efek tampilan', value: viewer.data.effectLabel },
                                { label: 'Urutan', value: viewer.data.sort },
                            ]}
                        />
                        <section className="border-t border-line pt-5">
                            <h3 className="text-[11px] font-semibold tracking-wide text-subtle uppercase">
                                Foto terbaru{previewItems.length > 0 && (viewer.data.itemsCount ?? 0) > previewItems.length ? ` (${previewItems.length} dari ${viewer.data.itemsCount})` : ''}
                            </h3>
                            {viewer.loading && previewItems.length === 0 ? (
                                <p className="mt-2 text-sm text-muted">Memuat foto…</p>
                            ) : previewItems.length === 0 ? (
                                <p className="mt-2 text-sm text-subtle">Album ini belum berisi foto.</p>
                            ) : (
                                <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                                    {previewItems.map((item, index) => (
                                        <li key={item.id}>
                                            <button
                                                type="button"
                                                onClick={() => setPreviewIndex(index)}
                                                className="block w-full overflow-hidden rounded-xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                                                aria-label={`Perbesar foto ${item.title || index + 1}`}
                                            >
                                                <MediaImage src={item.imageUrl} alt={item.title || 'Foto galeri'} className="aspect-square w-full" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                )}

                <Lightbox
                    images={previewItems.map((item) => ({ id: item.id, url: item.imageUrl, title: item.title, description: item.description }))}
                    index={previewIndex}
                    onIndexChange={setPreviewIndex}
                />
            </Modal>

            {del.dialog}
        </AdminLayout>
    );
}
