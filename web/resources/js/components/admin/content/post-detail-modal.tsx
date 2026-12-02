import { Download, ExternalLink, Pencil } from 'lucide-react';
import type { ReactNode } from 'react';

import { PublishBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DetailList } from '@/components/ui/detail-list';
import { HtmlContent } from '@/components/ui/html-content';
import { Modal } from '@/components/ui/modal';
import { formatDateTime, formatNumber } from '@/lib/format';

import { formatCalendarDate } from './dates';
import { FileTypeIcon, Thumbnail } from './thumbnail';
import type { AnnouncementRow, PostRow } from './types';

interface Props<T extends PostRow> {
    open: boolean;
    onClose: () => void;
    data: T | null;
    loading: boolean;
    error: string | null;
    title: string;
    editHref: (id: number) => string;
}

/** Modal "Lihat data" berita/artikel/pengumuman: gambar atau lampiran, metadata, isi, dan tautan ke website. */
export function PostDetailModal<T extends PostRow>({ open, onClose, data, loading, error, title, editHref }: Props<T>) {
    const attachment = data && isAnnouncement(data) ? data : null;

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={title}
            size="lg"
            footer={
                data && (
                    <>
                        <Button variant="secondary" onClick={onClose}>
                            Tutup
                        </Button>
                        {data.status === 1 && (
                            <Button variant="secondary" href={data.publicUrl} external icon={<ExternalLink className="size-4" />}>
                                Lihat di website
                            </Button>
                        )}
                        <Button variant="dark" href={editHref(data.id)} icon={<Pencil className="size-4" />}>
                            Ubah
                        </Button>
                    </>
                )
            }
        >
            {error && <p className="text-sm text-danger">{error}</p>}
            {data && (
                <div className="flex flex-col gap-6">
                    {!attachment && data.imageUrl && <Thumbnail src={data.imageUrl} alt={data.title} className="aspect-video w-full rounded-2xl [&_svg]:size-8" />}

                    {data.status !== 1 && (
                        <p className="rounded-control bg-warning-soft px-3.5 py-2.5 text-[13px] text-warning">Masih draf — belum tampil di website. Terbitkan agar dapat dilihat publik.</p>
                    )}

                    <DetailList
                        items={[
                            { label: 'Judul', value: data.title, full: true },
                            { label: 'Kategori', value: data.categoryLabel },
                            { label: 'Status', value: <PublishBadge status={data.status} /> },
                            { label: 'Tanggal tayang', value: formatCalendarDate(data.datePostDate) },
                            { label: 'Dilihat', value: `${formatNumber(data.hits)} kali` },
                            { label: 'Diperbarui oleh', value: data.author ?? (loading ? '…' : null) },
                            { label: 'Terakhir diubah', value: formatDateTime(data.lastUpdate) },
                            { label: 'Slug', value: data.slug ? <span className="font-display text-[13px]">{data.slug}</span> : null, full: true },
                            { label: 'Ringkasan SEO', value: data.seoDescription ?? (loading ? '…' : null), full: true },
                        ]}
                    />

                    {attachment && <AttachmentBlock data={attachment} />}

                    <Section title="Isi">
                        {data.contentHtml !== undefined ? (
                            data.contentHtml.trim() !== '' ? (
                                <HtmlContent html={data.contentHtml} className="text-sm" />
                            ) : (
                                <p className="text-sm text-subtle">Belum ada isi.</p>
                            )
                        ) : (
                            <p className="text-sm text-muted">{loading ? 'Memuat isi…' : '-'}</p>
                        )}
                    </Section>
                </div>
            )}
        </Modal>
    );
}

function AttachmentBlock({ data }: { data: AnnouncementRow }) {
    return (
        <Section title="Lampiran" boxed={false}>
            {data.attachment && data.attachmentUrl ? (
                <div className="flex flex-col gap-3">
                    {data.attachmentIsImage && <Thumbnail src={data.attachmentUrl} alt={data.title} className="h-64 w-full rounded-2xl sm:h-80 [&_img]:object-contain [&_svg]:size-8" />}
                    <a
                        href={data.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 rounded-control p-3 ring-1 ring-line ring-inset transition-colors hover:bg-surface-muted"
                    >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                            <FileTypeIcon extension={data.attachmentExtension} />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium text-fg">{data.attachment}</span>
                            <span className="text-xs text-muted uppercase">{data.attachmentExtension}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary">
                            <Download className="size-4" aria-hidden /> Unduh
                        </span>
                    </a>
                </div>
            ) : (
                <p className="text-sm text-subtle">Tidak ada lampiran.</p>
            )}
        </Section>
    );
}

function Section({ title, boxed = true, children }: { title: string; boxed?: boolean; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="text-[11px] font-semibold tracking-wide text-subtle uppercase">{title}</h3>
            {boxed ? <div className="rounded-2xl p-4 ring-1 ring-line ring-inset sm:p-5">{children}</div> : children}
        </section>
    );
}

function isAnnouncement(row: PostRow): row is AnnouncementRow {
    return 'attachmentUrl' in row;
}
