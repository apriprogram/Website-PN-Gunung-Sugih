import { Eye, Pencil, Plus, Search, Trash2, UserCog } from 'lucide-react';

import { LoginHistory } from '@/components/admin/system/login-history';
import type { UserRow } from '@/components/admin/system/types';
import { UserStatusBadge } from '@/components/admin/system/user-status-badge';
import { PageHeader } from '@/components/admin/page-header';
import { Avatar } from '@/components/ui/avatar';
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
import { formatDateTime, formatNumber, relativeTime } from '@/lib/format';
import type { PageProps, Paginated } from '@/types';

interface Props {
    users: Paginated<UserRow>;
    filters: { q: string; status: string };
    counts: { all: number; active: number; inactive: number };
}

export default function UserIndex({ users, filters: initialFilters, counts }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.users.index'), initialFilters);
    const viewer = useJsonResource<UserRow>();
    const del = useDeleteConfirm();

    return (
        <AdminLayout title="Pengguna" breadcrumbs={[{ label: 'Pengguna' }]}>
            <PageHeader
                title="Pengguna"
                description="Akun yang dapat masuk ke panel admin website Pengadilan Negeri Gunung Sugih."
                actions={
                    <Button variant="dark" href={route('admin.users.create')} icon={<Plus className="size-4" />}>
                        Tambah pengguna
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
                    { value: '1', label: 'Aktif', count: counts.active },
                    { value: '0', label: 'Nonaktif', count: counts.inactive },
                ]}
            />

            <Card>
                <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <Input
                        type="search"
                        aria-label="Cari pengguna"
                        placeholder="Cari nama, username, atau email…"
                        leading={<Search />}
                        className="w-full sm:max-w-sm"
                        value={filters.q}
                        onChange={(event) => setFilter('q', event.target.value, true)}
                    />
                </div>

                <div className="py-2">
                    <DataTable
                        rows={users.data}
                        rowKey={(row) => row.id}
                        empty={<EmptyState icon={<UserCog />} title="Pengguna tidak ditemukan" description="Ubah kata kunci atau filter status." />}
                        columns={[
                            {
                                key: 'name',
                                header: 'Pengguna',
                                cell: (row) => (
                                    <div className="flex min-w-0 items-center gap-3">
                                        <Avatar name={row.name} src={row.photo} />
                                        <div className="min-w-0">
                                            <p className="flex items-center gap-2 font-medium">
                                                <span className="truncate">{row.name}</span>
                                                {row.isSelf && <Badge tone="gold">Anda</Badge>}
                                            </p>
                                            <p className="truncate text-[13px] text-muted">@{row.username}</p>
                                            {/* Kolom email disembunyikan di bawah xl; tampilkan di sini agar tabel tidak sesak. */}
                                            <p className="hidden truncate text-[13px] text-muted md:block xl:hidden">{row.email}</p>
                                        </div>
                                    </div>
                                ),
                            },
                            { key: 'email', header: 'Email', className: 'hidden xl:table-cell', cell: (row) => <span className="break-all text-muted xl:break-normal">{row.email}</span> },
                            { key: 'status', header: 'Status', cell: (row) => <UserStatusBadge status={row.status} /> },
                            {
                                key: 'lastLogin',
                                header: 'Login terakhir',
                                cell: (row) =>
                                    row.lastLogin ? (
                                        <span className="whitespace-nowrap text-muted" title={formatDateTime(row.lastLogin)}>
                                            {relativeTime(row.lastLogin)}
                                        </span>
                                    ) : (
                                        <span className="text-subtle">Belum pernah</span>
                                    ),
                            },
                        ]}
                        actions={(row) => (
                            <>
                                <IconButton label="Lihat data" icon={<Eye />} onClick={() => viewer.open(route('admin.users.show', row.id), row)} />
                                <IconButton label="Ubah" icon={<Pencil />} tone="primary" href={route('admin.users.edit', row.id)} />
                                <IconButton
                                    label={row.isSelf ? 'Akun sendiri tidak dapat dihapus' : 'Hapus'}
                                    icon={<Trash2 />}
                                    tone="danger"
                                    disabled={row.isSelf}
                                    onClick={() => del.ask(route('admin.users.destroy', row.id), `${row.name} (@${row.username})`)}
                                />
                            </>
                        )}
                    />
                </div>

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={users.meta} />
                </div>
            </Card>

            <Modal
                open={viewer.isOpen}
                onClose={viewer.close}
                title="Detail pengguna"
                size="lg"
                footer={
                    viewer.data && (
                        <>
                            <Button variant="secondary" onClick={viewer.close}>
                                Tutup
                            </Button>
                            <Button variant="dark" href={route('admin.users.edit', viewer.data.id)} icon={<Pencil className="size-4" />}>
                                Ubah
                            </Button>
                        </>
                    )
                }
            >
                {viewer.error && <p className="text-sm text-danger">{viewer.error}</p>}
                {viewer.data && (
                    <div className="flex flex-col gap-6">
                        <div className="flex items-center gap-4">
                            <Avatar name={viewer.data.name} src={viewer.data.photo} size="lg" />
                            <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-2 text-base font-semibold text-fg">
                                    {viewer.data.name}
                                    <UserStatusBadge status={viewer.data.status} />
                                </p>
                                <p className="truncate text-[13px] text-muted">@{viewer.data.username}</p>
                            </div>
                        </div>
                        <DetailList
                            items={[
                                { label: 'Email', value: viewer.data.email },
                                { label: 'Nama lengkap', value: viewer.data.fullName },
                                { label: 'Login terakhir', value: viewer.data.lastLogin ? formatDateTime(viewer.data.lastLogin) : 'Belum pernah login' },
                                {
                                    label: 'Jumlah aktivitas',
                                    value: viewer.data.activitiesCount !== undefined ? `${formatNumber(viewer.data.activitiesCount)} aktivitas` : viewer.loading ? '…' : null,
                                },
                            ]}
                        />
                        <section>
                            <h3 className="mb-2 text-[11px] font-semibold tracking-wide text-subtle uppercase">10 riwayat login terakhir</h3>
                            {viewer.data.loginHistory ? <LoginHistory items={viewer.data.loginHistory} /> : <p className="text-sm text-muted">Memuat…</p>}
                        </section>
                    </div>
                )}
            </Modal>

            {del.dialog}
        </AdminLayout>
    );
}
