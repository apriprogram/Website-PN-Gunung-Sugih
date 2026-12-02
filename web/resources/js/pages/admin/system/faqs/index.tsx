import { CircleHelp, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';

import { FaqCategoryBadge } from '@/components/admin/system/faq-category-badge';
import type { FaqRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeleteConfirm } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
import { DetailList } from '@/components/ui/detail-list';
import { EmptyState } from '@/components/ui/empty-state';
import { HtmlContent } from '@/components/ui/html-content';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Pagination } from '@/components/ui/pagination';
import { Segmented } from '@/components/ui/segmented';
import { useJsonResource } from '@/hooks/use-json-resource';
import { useQueryFilters } from '@/hooks/use-query-filters';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatDateTime } from '@/lib/format';
import type { Option, PageProps, Paginated } from '@/types';

interface Props {
    faqs: Paginated<FaqRow>;
    filters: { q: string; kategori: string };
    categoryOptions: Option<string>[];
    counts: Record<string, number> & { all: number };
}

export default function FaqIndex({ faqs, filters: initialFilters, categoryOptions, counts }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.faqs.index'), initialFilters);
    const viewer = useJsonResource<FaqRow>();
    const del = useDeleteConfirm();
    const filtered = filters.q !== '' || filters.kategori !== '';

    return (
        <AdminLayout title="FAQ" breadcrumbs={[{ label: 'FAQ' }]}>
            <PageHeader
                title="FAQ"
                description="Pertanyaan yang sering diajukan masyarakat beserta jawabannya, dikelompokkan per kategori."
                actions={
                    <Button variant="dark" href={route('admin.faqs.create')} icon={<Plus className="size-4" />}>
                        Tambah FAQ
                    </Button>
                }
            />

            <Segmented
                label="Filter kategori"
                className="mb-5"
                value={filters.kategori}
                onChange={(value) => setFilter('kategori', value)}
                items={[
                    { value: '', label: 'Semua', count: counts.all },
                    ...categoryOptions.map((option) => ({ value: option.value, label: option.label, count: counts[option.value] ?? 0 })),
                ]}
            />

            <Card>
                <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <Input
                        type="search"
                        aria-label="Cari FAQ"
                        placeholder="Cari pertanyaan atau jawaban…"
                        leading={<Search />}
                        className="w-full sm:max-w-sm"
                        value={filters.q}
                        onChange={(event) => setFilter('q', event.target.value, true)}
                    />
                </div>

                <div className="py-2">
                    <DataTable
                        rows={faqs.data}
                        rowKey={(row) => row.id}
                        empty={
                            <EmptyState
                                icon={<CircleHelp />}
                                title={filtered ? 'FAQ tidak ditemukan' : 'Belum ada FAQ'}
                                description={filtered ? 'Coba kata kunci atau kategori lain.' : 'Tambahkan pertanyaan yang sering diajukan masyarakat.'}
                            />
                        }
                        columns={[
                            {
                                key: 'question',
                                header: 'Pertanyaan',
                                cell: (row) => <p className="line-clamp-2 max-w-xl font-medium">{row.question}</p>,
                            },
                            { key: 'category', header: 'Kategori', cell: (row) => <FaqCategoryBadge category={row.category} label={row.categoryLabel} /> },
                            { key: 'updatedAt', header: 'Diperbarui', cell: (row) => <span className="whitespace-nowrap text-muted">{formatDate(row.updatedAt)}</span> },
                        ]}
                        actions={(row) => (
                            <>
                                <IconButton label="Lihat data" icon={<Eye />} onClick={() => viewer.open(route('admin.faqs.show', row.id), row)} />
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" href={route('admin.faqs.edit', row.id)} />
                                <IconButton label="Hapus" icon={<Trash2 />} tone="danger" onClick={() => del.ask(route('admin.faqs.destroy', row.id), row.question)} />
                            </>
                        )}
                    />
                </div>

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={faqs.meta} />
                </div>
            </Card>

            <Modal
                open={viewer.isOpen}
                onClose={viewer.close}
                title="Detail FAQ"
                size="lg"
                footer={
                    viewer.data && (
                        <>
                            <Button variant="secondary" onClick={viewer.close}>
                                Tutup
                            </Button>
                            <Button variant="dark" href={route('admin.faqs.edit', viewer.data.id)} icon={<Pencil className="size-4" />}>
                                Ubah
                            </Button>
                        </>
                    )
                }
            >
                {viewer.error && <p className="text-sm text-danger">{viewer.error}</p>}
                {viewer.data && (
                    <div className="flex flex-col gap-5">
                        <div className="flex flex-col items-start gap-2">
                            <FaqCategoryBadge category={viewer.data.category} label={viewer.data.categoryLabel} />
                            <h3 className="font-display text-lg leading-snug font-semibold text-fg">{viewer.data.question}</h3>
                        </div>
                        <div className="rounded-2xl bg-surface-muted p-4 sm:p-5">
                            {viewer.data.answer ? (
                                <HtmlContent html={viewer.data.answer} />
                            ) : (
                                <p className="text-sm text-subtle">{viewer.loading ? 'Memuat jawaban…' : 'Belum ada jawaban.'}</p>
                            )}
                        </div>
                        <DetailList
                            items={[
                                { label: 'Dibuat oleh', value: viewer.data.creator ?? (viewer.loading ? '…' : null) },
                                { label: 'Dibuat', value: formatDateTime(viewer.data.createdAt) },
                                { label: 'Diperbarui', value: formatDateTime(viewer.data.updatedAt) },
                            ]}
                        />
                    </div>
                )}
            </Modal>

            {del.dialog}
        </AdminLayout>
    );
}
