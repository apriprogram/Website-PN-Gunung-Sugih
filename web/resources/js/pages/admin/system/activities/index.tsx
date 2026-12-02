import { Activity, RotateCcw, Search } from 'lucide-react';

import type { ActivityRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { DatePicker } from '@/components/ui/date-picker';
import { Input, Select } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { useQueryFilters } from '@/hooks/use-query-filters';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime, relativeTime } from '@/lib/format';
import type { Option, PageProps, Paginated } from '@/types';

interface Filters {
    q: string;
    module: string;
    user: string;
    from: string;
    to: string;
    [key: string]: string;
}

interface Props {
    activities: Paginated<ActivityRow>;
    filters: Filters;
    moduleOptions: Option<string>[];
    userOptions: Option<number>[];
}

function UserCell({ row }: { row: ActivityRow }) {
    if (!row.user) {
        return <span className="text-[13px] text-subtle">{row.userId ? `Pengguna terhapus (#${row.userId})` : 'Sistem'}</span>;
    }

    return (
        <span className="flex min-w-0 items-center gap-2">
            <Avatar name={row.user.name} src={row.user.photo} size="sm" />
            <span className="truncate text-[13px] font-medium">{row.user.name}</span>
        </span>
    );
}

export default function ActivityIndex({ activities, filters: initialFilters, moduleOptions, userOptions }: PageProps<Props>) {
    const { filters, setFilter, reset } = useQueryFilters(route('admin.activities.index'), initialFilters);
    const filtered = Object.values(filters).some((value) => value !== '');

    return (
        <AdminLayout title="Log Aktivitas" breadcrumbs={[{ label: 'Log Aktivitas' }]}>
            <PageHeader title="Log Aktivitas" description="Jejak perubahan data oleh pengguna panel admin. Log hanya dapat dibaca." />

            <Card>
                <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5">
                    <Input
                        type="search"
                        aria-label="Cari aktivitas"
                        placeholder="Cari teks aktivitas…"
                        leading={<Search />}
                        className="w-full lg:max-w-md"
                        value={filters.q}
                        onChange={(event) => setFilter('q', event.target.value, true)}
                    />
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_1fr_auto_auto_auto] lg:items-end">
                        <Field label="Modul">
                            {(field) => (
                                <Select {...field} options={moduleOptions} placeholder="Semua modul" value={filters.module} onChange={(e) => setFilter('module', e.target.value)} />
                            )}
                        </Field>
                        <Field label="Pengguna">
                            {(field) => (
                                <Select {...field} options={userOptions} placeholder="Semua pengguna" value={filters.user} onChange={(e) => setFilter('user', e.target.value)} />
                            )}
                        </Field>
                        <Field label="Dari tanggal">
                            {(field) => <DatePicker {...field} max={filters.to || undefined} value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />}
                        </Field>
                        <Field label="Sampai tanggal">
                            {(field) => <DatePicker {...field} min={filters.from || undefined} value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />}
                        </Field>
                        <Button variant="ghost" onClick={reset} disabled={!filtered} icon={<RotateCcw className="size-4" />} className="col-span-2 lg:col-span-1">
                            Atur ulang
                        </Button>
                    </div>
                </div>

                <div className="py-2">
                    <DataTable
                        rows={activities.data}
                        rowKey={(row) => row.id}
                        empty={
                            <EmptyState
                                icon={<Activity />}
                                title={filtered ? 'Tidak ada aktivitas yang cocok' : 'Belum ada aktivitas'}
                                description={filtered ? 'Ubah atau atur ulang filter.' : undefined}
                            />
                        }
                        mobileTitle={(row) => <span className="line-clamp-3 break-words">{row.activity || '-'}</span>}
                        columns={[
                            {
                                key: 'createdAt',
                                header: 'Waktu',
                                className: 'w-44',
                                cell: (row) => (
                                    <span className="flex flex-col whitespace-nowrap">
                                        <span className="text-[13px] text-fg">{formatDateTime(row.createdAt)}</span>
                                        <span className="text-[11px] text-subtle max-md:hidden">{relativeTime(row.createdAt)}</span>
                                    </span>
                                ),
                            },
                            { key: 'user', header: 'Pengguna', className: 'w-52', cell: (row) => <UserCell row={row} /> },
                            {
                                key: 'module',
                                header: 'Modul',
                                className: 'w-40',
                                cell: (row) => <Badge tone="neutral">{row.moduleLabel}</Badge>,
                            },
                            {
                                key: 'activity',
                                header: 'Aktivitas',
                                hideOnMobile: true,
                                cell: (row) => (
                                    <span className="line-clamp-2 break-words text-[13px]">
                                        {row.activity || '-'}
                                        {row.modelId ? <span className="ml-1.5 font-mono text-[11px] text-subtle">#{row.modelId}</span> : null}
                                    </span>
                                ),
                            },
                        ]}
                    />
                </div>

                <div className="border-t border-line p-4 sm:p-5">
                    <Pagination meta={activities.meta} />
                </div>
            </Card>
        </AdminLayout>
    );
}
