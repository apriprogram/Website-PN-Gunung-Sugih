import { ExternalLink, Pencil } from 'lucide-react';

import { Badge, PublishBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DetailList } from '@/components/ui/detail-list';
import { HtmlContent } from '@/components/ui/html-content';
import { Modal } from '@/components/ui/modal';
import { formatDate, formatDateTime, formatNumber } from '@/lib/format';

import { FileTypeIcon } from './thumbnail';
import type { PageMenu, PageRow } from './types';

interface Props {
    open: boolean;
    onClose: () => void;
    data: PageRow | null;
    loading: boolean;
    error: string | null;
}

/** Modal "Lihat data" halaman: metadata, menu yang menautkan, lampiran, dan isi. */
export function PageDetailModal({ open, onClose, data, loading, error }: Props) {
    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Detail halaman"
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
                        <Button variant="dark" href={route('admin.pages.edit', data.id)} icon={<Pencil className="size-4" />}>
                            Ubah
                        </Button>
                    </>
                )
            }
        >
            {error && <p className="text-sm text-danger">{error}</p>}
            {data && (
                <div className="flex flex-col gap-6">
                    {data.status !== 1 && (
                        <p className="rounded-control bg-warning-soft px-3.5 py-2.5 text-[13px] text-warning">Masih draf — belum tampil di website. Terbitkan agar dapat dilihat publik.</p>
                    )}

                    <DetailList
                        items={[
                            { label: 'Judul', value: data.title, full: true },
                            { label: 'Status', value: <PublishBadge status={data.status} /> },
                            { label: 'Dilihat', value: `${formatNumber(data.hits)} kali` },
                            { label: 'Dibuat', value: formatDate(data.datePost) },
                            { label: 'Terakhir diubah', value: formatDateTime(data.lastUpdate) },
                            { label: 'Diperbarui oleh', value: data.author ?? (loading ? '…' : null) },
                            { label: 'Menu terkait', value: data.menus ? <MenuBadges menus={data.menus} /> : loading ? '…' : null },
                            { label: 'Ringkasan SEO', value: data.seoDescription ?? (loading ? '…' : null), full: true },
                        ]}
                    />

                    <section className="flex flex-col gap-2">
                        <h3 className="text-[11px] font-semibold tracking-wide text-subtle uppercase">Lampiran dokumen</h3>
                        {data.files === undefined ? (
                            <p className="text-sm text-muted">{loading ? 'Memuat lampiran…' : '-'}</p>
                        ) : data.files.length === 0 ? (
                            <p className="text-sm text-subtle">Tidak ada lampiran.</p>
                        ) : (
                            <ul className="divide-y divide-line rounded-2xl ring-1 ring-line ring-inset">
                                {data.files.map((file) => (
                                    <li key={file.id}>
                                        <a
                                            href={file.url ?? undefined}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex min-h-11 items-center gap-3 px-4 py-2.5 transition-colors hover:bg-surface-muted"
                                        >
                                            <FileTypeIcon extension={file.extension} className="size-4 shrink-0 text-primary" />
                                            <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-fg">{file.name}</span>
                                            <span className="shrink-0 text-xs text-muted">{formatDate(file.uploadedAt)}</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="flex flex-col gap-2">
                        <h3 className="text-[11px] font-semibold tracking-wide text-subtle uppercase">Isi halaman</h3>
                        <div className="rounded-2xl p-4 ring-1 ring-line ring-inset sm:p-5">
                            {data.contentHtml !== undefined ? (
                                data.contentHtml.trim() !== '' ? (
                                    <HtmlContent html={data.contentHtml} className="text-sm" />
                                ) : (
                                    <p className="text-sm text-subtle">Belum ada isi.</p>
                                )
                            ) : (
                                <p className="text-sm text-muted">{loading ? 'Memuat isi…' : '-'}</p>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </Modal>
    );
}

/** Daftar nama menu navigasi yang menautkan halaman (menu nonaktif ditandai). */
export function MenuBadges({ menus, empty = 'Tidak ditautkan' }: { menus: PageMenu[]; empty?: string }) {
    if (menus.length === 0) {
        return <span className="text-[13px] text-subtle">{empty}</span>;
    }

    return (
        <span className="flex flex-wrap gap-1">
            {menus.map((menu) => (
                <Badge key={menu.id} tone={menu.active ? 'info' : 'neutral'} className="max-w-full truncate">
                    {menu.name}
                    {!menu.active && ' (nonaktif)'}
                </Badge>
            ))}
        </span>
    );
}
