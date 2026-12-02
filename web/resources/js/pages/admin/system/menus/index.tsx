import { Link } from '@inertiajs/react';
import { ChevronsDownUp, ChevronsUpDown, ListTree, Pencil, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import { MenuLinkTypeBadge, MenuStatusBadge, MenuTree, MenuUrlText } from '@/components/admin/system/menu-tree';
import type { MenuNode, MenuRow } from '@/components/admin/system/types';
import { PageHeader } from '@/components/admin/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeleteConfirm } from '@/components/ui/confirm-dialog';
import { DetailList } from '@/components/ui/detail-list';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Segmented } from '@/components/ui/segmented';
import { useJsonResource } from '@/hooks/use-json-resource';
import { useQueryFilters } from '@/hooks/use-query-filters';
import AdminLayout from '@/layouts/admin-layout';
import { formatDateTime } from '@/lib/format';
import type { PageProps } from '@/types';

interface Props {
    tree: MenuNode[];
    filters: { q: string; status: string };
    counts: { all: number; active: number; inactive: number };
}

function collectIds(nodes: MenuNode[], withChildrenOnly = true): number[] {
    return nodes.flatMap((node) => [...(!withChildrenOnly || node.children.length > 0 ? [node.id] : []), ...collectIds(node.children, withChildrenOnly)]);
}

export default function MenuIndex({ tree, filters: initialFilters, counts }: PageProps<Props>) {
    const { filters, setFilter } = useQueryFilters(route('admin.menus.index'), initialFilters);
    const viewer = useJsonResource<MenuRow>();
    const del = useDeleteConfirm();
    const filtered = filters.q !== '' || filters.status !== '';

    const allParentIds = useMemo(() => collectIds(tree), [tree]);
    // Awal: menu utama terbuka (submenu terlihat). Saat memfilter, semua cabang dibuka agar hasil terlihat.
    const [expanded, setExpanded] = useState<Set<number>>(() => new Set(filtered ? allParentIds : tree.map((node) => node.id)));

    const [shownTree, setShownTree] = useState(tree);
    if (tree !== shownTree) {
        setShownTree(tree);
        if (filtered) setExpanded(new Set(allParentIds));
    }

    const toggle = (id: number) =>
        setExpanded((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });

    const allOpen = allParentIds.length > 0 && allParentIds.every((id) => expanded.has(id));
    const total = useMemo(() => collectIds(tree, false).length, [tree]);

    return (
        <AdminLayout title="Menu Navigasi" breadcrumbs={[{ label: 'Menu Navigasi' }]}>
            <PageHeader
                title="Menu Navigasi"
                description="Susunan menu utama, submenu, dan sub-submenu di header website. Menu yang masih punya submenu tidak dapat dihapus."
                actions={
                    <Button variant="dark" href={route('admin.menus.create')} icon={<Plus className="size-4" />}>
                        Tambah menu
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
                        aria-label="Cari menu"
                        placeholder="Cari nama menu, tautan, atau halaman…"
                        leading={<Search />}
                        className="w-full sm:max-w-sm"
                        value={filters.q}
                        onChange={(event) => setFilter('q', event.target.value, true)}
                    />
                    {allParentIds.length > 0 && (
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setExpanded(new Set(allOpen ? [] : allParentIds))}
                            icon={allOpen ? <ChevronsDownUp className="size-4" /> : <ChevronsUpDown className="size-4" />}
                        >
                            {allOpen ? 'Tutup semua' : 'Buka semua'}
                        </Button>
                    )}
                </div>

                <div className="p-2 sm:p-3">
                    {tree.length === 0 ? (
                        <EmptyState
                            icon={<ListTree />}
                            title={filtered ? 'Menu tidak ditemukan' : 'Belum ada menu'}
                            description={filtered ? 'Coba kata kunci atau status lain.' : 'Tambahkan menu utama terlebih dahulu.'}
                        />
                    ) : (
                        <MenuTree
                            nodes={tree}
                            expanded={expanded}
                            onToggle={toggle}
                            onView={(menu) => viewer.open(route('admin.menus.show', menu.id), menu)}
                            onDelete={(menu) => del.ask(route('admin.menus.destroy', menu.id), menu.name)}
                        />
                    )}
                </div>

                {tree.length > 0 && (
                    <p className="border-t border-line px-4 py-3 text-[13px] text-muted sm:px-5">
                        {filtered ? `${total} menu ditampilkan (termasuk induk sebagai konteks).` : `${total} menu dalam ${tree.length} menu utama.`}
                    </p>
                )}
            </Card>

            <Modal
                open={viewer.isOpen}
                onClose={viewer.close}
                title="Detail menu"
                size="lg"
                footer={
                    viewer.data && (
                        <>
                            <Button variant="secondary" onClick={viewer.close}>
                                Tutup
                            </Button>
                            <Button variant="dark" href={route('admin.menus.edit', viewer.data.id)} icon={<Pencil className="size-4" />}>
                                Ubah
                            </Button>
                        </>
                    )
                }
            >
                {viewer.error && <p className="text-sm text-danger">{viewer.error}</p>}
                {viewer.data && (
                    <DetailList
                        items={[
                            { label: 'Nama menu', value: viewer.data.name, full: true },
                            {
                                label: 'Menu induk',
                                value: viewer.data.parentId === 0 ? 'Menu utama' : viewer.data.parent ? viewer.data.parent.name : viewer.loading ? '…' : <Badge tone="warning">Induk tidak ditemukan (#{viewer.data.parentId})</Badge>,
                            },
                            { label: 'Status', value: <MenuStatusBadge status={viewer.data.status} /> },
                            { label: 'Jenis tautan', value: <MenuLinkTypeBadge type={viewer.data.linkType} label={viewer.data.linkTypeLabel} /> },
                            { label: 'Buka di tab baru', value: viewer.data.newTab ? 'Ya' : 'Tidak' },
                            {
                                label: 'Halaman',
                                value:
                                    viewer.data.pageId === null
                                        ? null
                                        : viewer.data.page
                                          ? (
                                                <Link href={route('admin.pages.edit', viewer.data.page.id)} className="font-medium text-primary hover:underline">
                                                    {viewer.data.page.title}
                                                </Link>
                                            )
                                          : `#${viewer.data.pageId} (tidak ditemukan)`,
                                full: true,
                            },
                            { label: 'Tautan tersimpan', value: viewer.data.externalLink && <span className="font-mono text-[13px] break-all">{viewer.data.externalLink}</span>, full: true },
                            { label: 'URL publik', value: <MenuUrlText menu={viewer.data} className="text-sm" />, full: true },
                            { label: 'Slug', value: viewer.data.slug && <span className="font-display text-[13px] break-all">{viewer.data.slug}</span>, full: true },
                            { label: 'Jumlah submenu', value: viewer.data.childrenCount !== undefined ? String(viewer.data.childrenCount) : '…' },
                            { label: 'Diperbarui', value: formatDateTime(viewer.data.updatedAt) },
                        ]}
                    />
                )}
            </Modal>

            {del.dialog}
        </AdminLayout>
    );
}
