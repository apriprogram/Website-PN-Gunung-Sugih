import { ArrowUpDown, Eye, FolderTree, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { useMemo, useState } from 'react';

import { EmployeeCategoryManager } from '@/components/admin/media/employee-category-manager';
import { MediaImage } from '@/components/admin/media/media-image';
import { ReorderModal } from '@/components/admin/media/reorder-modal';
import { type EmployeeCategoryRow, type EmployeeRow, roleModelTone } from '@/components/admin/media/types';
import { PageHeader } from '@/components/admin/page-header';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeleteConfirm } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
import { DetailList } from '@/components/ui/detail-list';
import { EmptyState } from '@/components/ui/empty-state';
import { HtmlContent } from '@/components/ui/html-content';
import { IconButton } from '@/components/ui/icon-button';
import { Input, Select } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Pagination } from '@/components/ui/pagination';
import { Segmented } from '@/components/ui/segmented';
import { useJsonResource } from '@/hooks/use-json-resource';
import { useQueryFilters } from '@/hooks/use-query-filters';
import AdminLayout from '@/layouts/admin-layout';
import type { Option, PageProps, Paginated } from '@/types';

interface Props {
    employees: Paginated<EmployeeRow>;
    filters: { q: string; category: string; role: string };
    categories: EmployeeCategoryRow[];
    roleModelOptions: Option<number>[];
    counts: { all: number; 1: number; 2: number };
    /** Seluruh pegawai kategori terpilih untuk "Atur urutan"; null bila filter kategori kosong. */
    sortable: EmployeeRow[] | null;
}

const NO_ROWS: EmployeeRow[] = [];

export default function EmployeeIndex({ employees, filters: initialFilters, categories, counts, sortable }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.employees.index'), initialFilters);
    const viewer = useJsonResource<EmployeeRow>();
    const del = useDeleteConfirm();
    const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
    const [reorderOpen, setReorderOpen] = useState(false);

    const categoryOptions = useMemo(
        () => categories.map((category) => ({ value: category.id, label: `${category.title} (${category.employeesCount ?? 0})` })),
        [categories],
    );
    const selectedCategory = categories.find((category) => String(category.id) === filters.category) ?? null;

    return (
        <AdminLayout title="Pegawai" breadcrumbs={[{ label: 'Pegawai' }]}>
            <PageHeader
                title="Pegawai"
                description="Profil hakim dan pegawai yang tampil di halaman Profil Pegawai website, dikelompokkan per kategori."
                actions={
                    <>
                        <Button variant="secondary" onClick={() => setCategoryManagerOpen(true)} icon={<FolderTree className="size-4" />}>
                            Kelola kategori
                        </Button>
                        <Button variant="secondary" onClick={() => setReorderOpen(true)} icon={<ArrowUpDown className="size-4" />}>
                            Atur urutan
                        </Button>
                        <Button
                            variant="dark"
                            href={route('admin.employees.create', filters.category ? { category: filters.category } : {})}
                            icon={<Plus className="size-4" />}
                        >
                            Tambah pegawai
                        </Button>
                    </>
                }
            />

            <Segmented
                label="Filter role model"
                className="mb-5"
                value={filters.role}
                onChange={(value) => setFilter('role', value)}
                items={[
                    { value: '', label: 'Semua', count: counts.all },
                    { value: '1', label: 'Role Model', count: counts[1] },
                    { value: '2', label: 'Agen Perubahan', count: counts[2] },
                ]}
            />

            <Card>
                <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:p-5">
                    <Input
                        type="search"
                        aria-label="Cari pegawai"
                        placeholder="Cari nama, NIP, atau jabatan…"
                        leading={<Search />}
                        className="w-full sm:max-w-sm"
                        value={filters.q}
                        onChange={(event) => setFilter('q', event.target.value, true)}
                    />
                    <Select
                        aria-label="Filter kategori"
                        className="w-full sm:max-w-xs"
                        placeholder="Semua kategori"
                        options={categoryOptions}
                        value={filters.category}
                        onChange={(event) => setFilter('category', event.target.value)}
                    />
                </div>

                <div className="py-2">
                    <DataTable
                        rows={employees.data}
                        rowKey={(row) => row.id}
                        empty={<EmptyState icon={<Users />} title="Belum ada pegawai" description="Tidak ada pegawai yang cocok dengan filter ini." />}
                        columns={[
                            {
                                key: 'name',
                                header: 'Pegawai',
                                cell: (row) => (
                                    <div className="flex min-w-0 items-center gap-3">
                                        <Avatar name={row.name} src={row.photoUrl} size="md" rounded="xl" />
                                        <div className="min-w-0">
                                            <p className="line-clamp-2 font-medium">{row.name}</p>
                                            <p className="truncate font-mono text-[11px] text-subtle">{row.nip && row.nip !== '-' ? `NIP ${row.nip}` : 'NIP -'}</p>
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'position',
                                header: 'Jabatan',
                                cell: (row) => (
                                    <div className="min-w-0">
                                        <span className="line-clamp-2">{row.position || '-'}</span>
                                        {/* Di layar sempit kolom golongan/kategori disembunyikan: tampilkan di sini. */}
                                        <span className="mt-0.5 line-clamp-1 text-xs text-muted 2xl:hidden">
                                            {[row.category?.title, row.grade && row.grade !== '-' ? row.grade : null].filter(Boolean).join(' · ') || null}
                                        </span>
                                    </div>
                                ),
                            },
                            { key: 'grade', header: 'Golongan', className: 'hidden 2xl:table-cell', hideOnMobile: true, cell: (row) => <span className="text-muted">{row.grade || '-'}</span> },
                            { key: 'category', header: 'Kategori', className: 'hidden 2xl:table-cell', hideOnMobile: true, cell: (row) => <span className="text-muted">{row.category?.title ?? '-'}</span> },
                            {
                                key: 'roleModel',
                                header: 'Role model',
                                cell: (row) =>
                                    roleModelTone[row.roleModel] ? (
                                        <Badge tone={roleModelTone[row.roleModel]} dot>
                                            {row.roleModelLabel}
                                        </Badge>
                                    ) : (
                                        <span className="text-subtle">-</span>
                                    ),
                            },
                            { key: 'sort', header: 'Urutan', align: 'right', cell: (row) => <span className="tabular-nums">{row.sort ?? '-'}</span> },
                        ]}
                        actions={(row) => (
                            <>
                                <IconButton label="Lihat data" icon={<Eye />} onClick={() => viewer.open(route('admin.employees.show', row.id), row)} />
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" href={route('admin.employees.edit', row.id)} />
                                <IconButton label="Hapus" icon={<Trash2 />} tone="danger" onClick={() => del.ask(route('admin.employees.destroy', row.id), row.name)} />
                            </>
                        )}
                    />
                </div>

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={employees.meta} />
                </div>
            </Card>

            <EmployeeDetailModal viewer={viewer} />

            <EmployeeCategoryManager open={categoryManagerOpen} onClose={() => setCategoryManagerOpen(false)} categories={categories} />

            <ReorderModal
                open={reorderOpen}
                onClose={() => setReorderOpen(false)}
                title="Atur urutan pegawai"
                description="Urutan berlaku di dalam satu kategori dan dipakai pada halaman profil pegawai website."
                items={sortable ?? NO_ROWS}
                getKey={(row) => row.id}
                getLabel={(row) => row.name}
                url={route('admin.employees.reorder')}
                extraData={selectedCategory ? { category_id: selectedCategory.id } : undefined}
                header={
                    <Select
                        aria-label="Kategori yang diurutkan"
                        placeholder="Pilih kategori…"
                        options={categoryOptions}
                        value={filters.category}
                        onChange={(event) => setFilter('category', event.target.value)}
                    />
                }
                empty={
                    <EmptyState
                        icon={<ArrowUpDown />}
                        title={selectedCategory ? 'Kategori ini belum memiliki pegawai' : 'Pilih kategori terlebih dahulu'}
                        description={selectedCategory ? undefined : 'Urutan pegawai diatur per kategori, mis. Hakim atau Kepaniteraan.'}
                        className="py-8"
                    />
                }
                renderItem={(row) => (
                    <div className="flex min-w-0 items-center gap-3">
                        <Avatar name={row.name} src={row.photoUrl} size="sm" rounded="xl" />
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-fg">{row.name}</p>
                            <p className="truncate text-xs text-muted">{row.position || '-'}</p>
                        </div>
                    </div>
                )}
            />

            {del.dialog}
        </AdminLayout>
    );
}

function EmployeeDetailModal({ viewer }: { viewer: ReturnType<typeof useJsonResource<EmployeeRow>> }) {
    const data = viewer.data;

    return (
        <Modal
            open={viewer.isOpen}
            onClose={viewer.close}
            title="Detail pegawai"
            size="lg"
            footer={
                data && (
                    <>
                        <Button variant="secondary" onClick={viewer.close}>
                            Tutup
                        </Button>
                        <Button variant="dark" href={route('admin.employees.edit', data.id)} icon={<Pencil className="size-4" />}>
                            Ubah
                        </Button>
                    </>
                )
            }
        >
            {viewer.error && <p className="text-sm text-danger">{viewer.error}</p>}
            {data && (
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-5 sm:flex-row">
                        <MediaImage
                            src={data.photoUrl}
                            alt={`Foto ${data.name}`}
                            fallbackIcon={<Users aria-hidden />}
                            fallbackLabel="Belum ada foto"
                            className="aspect-[3/4] w-36 shrink-0 rounded-2xl sm:w-44"
                        />
                        <div className="flex min-w-0 flex-1 flex-col gap-4">
                            <div>
                                <p className="font-display text-lg leading-snug font-semibold text-fg">{data.name}</p>
                                <p className="mt-0.5 text-sm text-muted">{data.position || '-'}</p>
                                {roleModelTone[data.roleModel] && (
                                    <Badge tone={roleModelTone[data.roleModel]} dot className="mt-2">
                                        {data.roleModelLabel}
                                    </Badge>
                                )}
                            </div>
                            <DetailList
                                items={[
                                    { label: 'NIP', value: data.nip ? <span className="font-mono">{data.nip}</span> : null },
                                    { label: 'Golongan', value: data.grade },
                                    { label: 'Kategori', value: data.category?.title },
                                    { label: 'Urutan', value: data.sort },
                                ]}
                            />
                        </div>
                    </div>
                    <TextSection title="Deskripsi" html={data.description} />
                    <TextSection title="Visi & misi" html={data.visionMission} />
                </div>
            )}
        </Modal>
    );
}

function TextSection({ title, html }: { title: string; html: string | null }) {
    return (
        <section className="border-t border-line pt-5">
            <h3 className="text-[11px] font-semibold tracking-wide text-subtle uppercase">{title}</h3>
            {html && html.trim() !== '' ? <HtmlContent html={html} className="mt-2 text-sm sm:text-sm" /> : <p className="mt-1 text-sm text-subtle">-</p>}
        </section>
    );
}
