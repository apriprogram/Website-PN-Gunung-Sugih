import { ArrowUpDown, ExternalLink, Eye, ImageOff, Pencil, Plus, Presentation, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { MediaImage } from '@/components/admin/media/media-image';
import { ReorderModal } from '@/components/admin/media/reorder-modal';
import type { SlideRow } from '@/components/admin/media/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeleteConfirm } from '@/components/ui/confirm-dialog';
import { DetailList } from '@/components/ui/detail-list';
import { EmptyState } from '@/components/ui/empty-state';
import { HtmlContent } from '@/components/ui/html-content';
import { IconButton } from '@/components/ui/icon-button';
import { Modal } from '@/components/ui/modal';
import { useJsonResource } from '@/hooks/use-json-resource';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime, formatNumber, stripHtml } from '@/lib/format';
import type { PageProps } from '@/types';

interface Props {
    slides: SlideRow[];
}

export default function SlideIndex({ slides }: PageProps<Props>) {
    const viewer = useJsonResource<SlideRow>();
    const del = useDeleteConfirm();
    const [reorderOpen, setReorderOpen] = useState(false);

    return (
        <AdminLayout title="Slide Beranda" breadcrumbs={[{ label: 'Slide Beranda' }]}>
            <PageHeader
                title="Slide Beranda"
                description={`Gambar besar yang bergantian di bagian atas beranda website, tampil sesuai urutan. Saat ini ${formatNumber(slides.length)} slide.`}
                actions={
                    <>
                        <Button variant="secondary" onClick={() => setReorderOpen(true)} disabled={slides.length < 2} icon={<ArrowUpDown className="size-4" />}>
                            Atur urutan
                        </Button>
                        <Button variant="dark" href={route('admin.slides.create')} icon={<Plus className="size-4" />}>
                            Tambah slide
                        </Button>
                    </>
                }
            />

            {slides.length === 0 ? (
                <Card>
                    <EmptyState
                        icon={<Presentation />}
                        title="Belum ada slide"
                        description="Tambahkan slide agar beranda website menampilkan gambar utama."
                        action={
                            <Button variant="dark" href={route('admin.slides.create')} icon={<Plus className="size-4" />}>
                                Tambah slide
                            </Button>
                        }
                    />
                </Card>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 2xl:grid-cols-3">
                    {slides.map((slide, index) => (
                        <li key={slide.id} className="card flex min-w-0 flex-col overflow-hidden">
                            <div className="relative">
                                <MediaImage src={slide.imageUrl} alt={slide.title} className="aspect-[16/7] w-full" fallbackIcon={<ImageOff aria-hidden />} fallbackLabel="Gambar tidak ditemukan" />
                                <span className="absolute top-3 left-3 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-semibold text-white tabular-nums">
                                    Urutan {slide.sort ?? index + 1}
                                </span>
                            </div>
                            <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
                                <h2 className="line-clamp-2 text-[15px] leading-snug font-semibold text-fg">{slide.title}</h2>
                                {stripHtml(slide.description) ? (
                                    <p className="line-clamp-2 text-[13px] text-muted">{stripHtml(slide.description, 180)}</p>
                                ) : (
                                    <p className="text-[13px] text-subtle">Tanpa deskripsi</p>
                                )}
                                {slide.buttonUrl && (
                                    <a
                                        href={slide.buttonUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                                    >
                                        <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                                        <span className="truncate">{slide.buttonUrl}</span>
                                    </a>
                                )}
                                <div className="mt-auto flex items-center justify-end gap-1 border-t border-line pt-3">
                                    <IconButton label="Lihat data" icon={<Eye />} size="md" onClick={() => viewer.open(route('admin.slides.show', slide.id), slide)} />
                                    <IconButton label="Ubah" icon={<Pencil />} size="md" tone="primary" href={route('admin.slides.edit', slide.id)} />
                                    <IconButton label="Hapus" icon={<Trash2 />} size="md" tone="danger" onClick={() => del.ask(route('admin.slides.destroy', slide.id), slide.title)} />
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <Modal
                open={viewer.isOpen}
                onClose={viewer.close}
                title="Detail slide"
                size="lg"
                footer={
                    viewer.data && (
                        <>
                            <Button variant="secondary" onClick={viewer.close}>
                                Tutup
                            </Button>
                            <Button variant="dark" href={route('admin.slides.edit', viewer.data.id)} icon={<Pencil className="size-4" />}>
                                Ubah
                            </Button>
                        </>
                    )
                }
            >
                {viewer.error && <p className="text-sm text-danger">{viewer.error}</p>}
                {viewer.data && (
                    <div className="flex flex-col gap-5">
                        <MediaImage src={viewer.data.imageUrl} alt={viewer.data.title} className="aspect-[16/7] w-full rounded-2xl" fallbackLabel="Gambar tidak ditemukan di server media" />
                        <DetailList
                            items={[
                                { label: 'Judul', value: viewer.data.title, full: true },
                                { label: 'Urutan', value: viewer.data.sort },
                                { label: 'Terakhir diubah', value: formatDateTime(viewer.data.dateTime) },
                                {
                                    label: 'Tautan tombol',
                                    full: true,
                                    value: viewer.data.buttonUrl ? (
                                        <a href={viewer.data.buttonUrl} target="_blank" rel="noopener noreferrer" className="font-medium break-all text-primary hover:underline">
                                            {viewer.data.button}
                                        </a>
                                    ) : (
                                        viewer.data.button || null
                                    ),
                                },
                                {
                                    label: 'Deskripsi',
                                    full: true,
                                    // Data lama berupa HTML, data baru teks polos dengan baris baru.
                                    value: stripHtml(viewer.data.description) ? <HtmlContent html={viewer.data.description} className="text-sm whitespace-pre-line sm:text-sm" /> : null,
                                },
                                { label: 'Nama file', value: viewer.data.image ? <span className="font-mono text-xs">{viewer.data.image}</span> : null, full: true },
                            ]}
                        />
                    </div>
                )}
            </Modal>

            <ReorderModal
                open={reorderOpen}
                onClose={() => setReorderOpen(false)}
                title="Atur urutan slide"
                description="Slide pertama tampil paling awal di beranda."
                items={slides}
                getKey={(slide) => slide.id}
                getLabel={(slide) => slide.title}
                url={route('admin.slides.reorder')}
                renderItem={(slide) => (
                    <div className="flex min-w-0 items-center gap-3">
                        <MediaImage src={slide.imageUrl} alt="" className="aspect-[16/9] w-16 shrink-0 rounded-lg sm:w-20" />
                        <p className="line-clamp-2 text-sm font-medium text-fg">{slide.title}</p>
                    </div>
                )}
            />

            {del.dialog}
        </AdminLayout>
    );
}
