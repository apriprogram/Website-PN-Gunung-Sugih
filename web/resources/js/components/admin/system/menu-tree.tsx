import { ChevronRight, CornerDownRight, ExternalLink, Eye, FileText, Link2, Pencil, Plus, Trash2, Wand2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge, type BadgeTone } from '@/components/ui/badge';
import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/lib/cn';

import type { MenuLinkType, MenuNode, MenuRow } from './types';

const linkTypeStyles: Record<MenuLinkType, { tone: BadgeTone; icon: ReactNode }> = {
    page: { tone: 'info', icon: <FileText className="size-3" aria-hidden /> },
    external: { tone: 'gold', icon: <Link2 className="size-3" aria-hidden /> },
    auto: { tone: 'neutral', icon: <Wand2 className="size-3" aria-hidden /> },
};

/** Badge jenis tautan menu: Halaman / Tautan eksternal / Otomatis. */
export function MenuLinkTypeBadge({ type, label }: { type: MenuLinkType; label: string }) {
    const style = linkTypeStyles[type];
    return (
        <Badge tone={style.tone}>
            {style.icon}
            {label}
        </Badge>
    );
}

/** Badge status aktif/nonaktif menu. */
export function MenuStatusBadge({ status }: { status: number }) {
    return status === 1 ? (
        <Badge tone="success" dot>
            Aktif
        </Badge>
    ) : (
        <Badge tone="neutral" dot>
            Nonaktif
        </Badge>
    );
}

interface TreeProps {
    nodes: MenuNode[];
    expanded: Set<number>;
    onToggle: (id: number) => void;
    onView: (menu: MenuNode) => void;
    onDelete: (menu: MenuNode) => void;
}

/**
 * Pohon menu navigasi (pola disclosure: tombol buka/tutup dengan aria-expanded).
 * Garis panduan di kiri menandai tingkat submenu; di HP tombol aksi turun ke baris kedua.
 */
export function MenuTree({ nodes, ...props }: TreeProps) {
    return (
        <ul className="flex flex-col divide-y divide-line">
            {nodes.map((node) => (
                <li key={node.id} className="py-1.5 first:pt-0 last:pb-0">
                    <MenuTreeItem node={node} {...props} />
                </li>
            ))}
        </ul>
    );
}

function MenuTreeItem({ node, expanded, onToggle, onView, onDelete }: { node: MenuNode } & Omit<TreeProps, 'nodes'>) {
    const hasChildren = node.children.length > 0;
    const open = hasChildren && expanded.has(node.id);
    const groupId = `menu-children-${node.id}`;

    return (
        <>
            <div className={cn('group flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl px-1.5 py-2 transition-colors hover:bg-surface-muted sm:flex-nowrap sm:px-2')}>
                <div className="flex min-w-0 flex-1 basis-56 items-start gap-1.5 sm:gap-2">
                    {hasChildren ? (
                        <button
                            type="button"
                            onClick={() => onToggle(node.id)}
                            aria-expanded={open}
                            aria-controls={groupId}
                            aria-label={`${open ? 'Tutup' : 'Buka'} submenu ${node.name}`}
                            className="relative flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-fg max-sm:before:absolute max-sm:before:-inset-1 max-sm:before:content-['']"
                        >
                            <ChevronRight className={cn('size-4 transition-transform', open && 'rotate-90')} aria-hidden />
                        </button>
                    ) : (
                        <span className="flex size-8 shrink-0 items-center justify-center text-subtle" aria-hidden>
                            {node.depth > 0 && <CornerDownRight className="size-3.5" />}
                        </span>
                    )}

                    <div className="min-w-0 flex-1 py-0.5">
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className={cn('font-medium text-fg', node.depth === 0 && 'font-semibold', !node.matched && 'text-muted')}>{node.name}</span>
                            {hasChildren && <span className="text-[11px] text-subtle tabular-nums">{node.children.length} submenu</span>}
                            {node.orphan && <Badge tone="warning">Induk tidak ditemukan</Badge>}
                            {node.newTab && <Badge tone="neutral">Tab baru</Badge>}
                            <MenuStatusBadge status={node.status} />
                        </p>
                        <p className="mt-1 flex min-w-0 items-center gap-2">
                            <MenuLinkTypeBadge type={node.linkType} label={node.linkTypeLabel} />
                            <MenuUrlText menu={node} />
                        </p>
                    </div>
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-0.5">
                    <IconButton label="Lihat data" icon={<Eye />} onClick={() => onView(node)} />
                    <IconButton label="Ubah" icon={<Pencil />} tone="primary" href={route('admin.menus.edit', node.id)} />
                    <IconButton label="Tambah submenu" icon={<Plus />} href={route('admin.menus.create', { parent: node.id })} />
                    <IconButton label="Hapus" icon={<Trash2 />} tone="danger" onClick={() => onDelete(node)} />
                </div>
            </div>

            {open && (
                <ul id={groupId} className="mt-0.5 ml-4 flex flex-col border-l border-line pl-1.5 sm:ml-5 sm:pl-3">
                    {node.children.map((child) => (
                        <li key={child.id}>
                            <MenuTreeItem node={child} expanded={expanded} onToggle={onToggle} onView={onView} onDelete={onDelete} />
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

/** URL publik menu (hasil MenuUrl::resolve) sebagai tautan kecil. */
export function MenuUrlText({ menu, className }: { menu: Pick<MenuRow, 'url' | 'href' | 'opensNewTab'>; className?: string }) {
    if (!menu.href) {
        return <span className={cn('truncate text-xs text-subtle', className)}>Tanpa tautan (#)</span>;
    }

    return (
        <a
            href={menu.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('inline-flex min-w-0 items-center gap-1 text-xs text-muted hover:text-primary hover:underline', className)}
            title={menu.href}
        >
            <span className="truncate font-mono">{menu.url}</span>
            {menu.opensNewTab && <ExternalLink className="size-3 shrink-0" aria-hidden />}
        </a>
    );
}
