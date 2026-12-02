import { Dialog, DialogBackdrop, DialogPanel } from '@headlessui/react';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, ChevronRight, LogIn, Menu, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';

import { cn } from '@/lib/cn';

import { MaybeNoTranslate } from './no-translate';
import { SmartLink } from './smart-link';
import type { SiteMenuItem, SitePageProps } from './types';

/** Status aktif: path sama/turunan dari `match`; bila URL menu memiliki query, query harus cocok. */
function matches(item: SiteMenuItem, path: string, search: URLSearchParams): boolean {
    const target = item.match;
    if (!target) return false;
    if (target === '/') return path === '/';
    if (path !== target && !path.startsWith(`${target}/`)) return false;

    const query = item.url.split('?')[1];
    if (!query) return true;
    for (const [key, value] of new URLSearchParams(query)) {
        if (search.get(key) !== value) return false;
    }
    return true;
}

function isActive(item: SiteMenuItem, path: string, search: URLSearchParams): boolean {
    return matches(item, path, search) || item.children.some((child) => isActive(child, path, search));
}

function useActiveMatcher() {
    const { url } = usePage();
    return useMemo(() => {
        const [path, query = ''] = url.split('#')[0].split('?');
        const search = new URLSearchParams(query);
        return (item: SiteMenuItem) => isActive(item, path || '/', search);
    }, [url]);
}

/*
 * Dropdown desktop bertingkat memakai grup bernama Tailwind (group/l0 … group/l3) agar tiap tingkat
 * hanya terbuka saat induknya di-hover atau mendapat fokus keyboard. Kelas ditulis lengkap supaya terdeteksi Tailwind.
 */
const LEVEL_GROUP = ['group/l0', 'group/l1', 'group/l2', 'group/l3'];
const LEVEL_SHOW = [
    'group-hover/l0:visible group-hover/l0:opacity-100 group-hover/l0:translate-y-0 group-focus-within/l0:visible group-focus-within/l0:opacity-100 group-focus-within/l0:translate-y-0',
    'group-hover/l1:visible group-hover/l1:opacity-100 group-hover/l1:translate-x-0 group-focus-within/l1:visible group-focus-within/l1:opacity-100 group-focus-within/l1:translate-x-0',
    'group-hover/l2:visible group-hover/l2:opacity-100 group-hover/l2:translate-x-0 group-focus-within/l2:visible group-focus-within/l2:opacity-100 group-focus-within/l2:translate-x-0',
    'group-hover/l3:visible group-hover/l3:opacity-100 group-hover/l3:translate-x-0 group-focus-within/l3:visible group-focus-within/l3:opacity-100 group-focus-within/l3:translate-x-0',
];

/**
 * Navbar website: transparan di atas hero beranda, solid putih setelah digulir (halaman tanpa hero: selalu solid).
 * ≥ 1280px menu horizontal dengan dropdown; di bawahnya tombol "Menu" membuka laci akordeon.
 */
export function SiteHeader({ overHero = false }: { overHero?: boolean }) {
    const { site } = usePage<SitePageProps>().props;
    const isItemActive = useActiveMatcher();
    const [scrolled, setScrolled] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 32);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => router.on('navigate', () => setDrawerOpen(false)), []);

    const solid = scrolled || !overHero;
    const total = site.menu.length;

    return (
        <header
            data-solid={solid ? 'true' : 'false'}
            className={cn(
                'site-header fixed inset-x-0 top-0 z-[1200] border-b transition-[background-color,border-color,color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none',
                // Transparan: hanya garis tipis putih (masthead). Solid: kaca beku tipis tanpa bayangan.
                solid ? 'border-line bg-white/88 text-fg backdrop-blur-md backdrop-saturate-150' : 'border-white/12 bg-transparent text-white',
            )}
        >
            {/* Tiga zona: brand | menu (terpusat di kolom tengah ≥ 90rem, tepat di tengah layar ≥ 2xl) | aksi. Tinggi menyusut 76 → 64px saat digulir. */}
            <div
                className={cn(
                    'grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 transition-[height] duration-300 motion-reduce:transition-none sm:px-6 lg:px-10 xl:grid-cols-[auto_minmax(0,1fr)_auto] 2xl:grid-cols-[1fr_auto_1fr] 2xl:px-14',
                    solid ? 'h-16' : 'h-16 xl:h-[76px]',
                )}
            >
                <Brand solid={solid} />

                <nav
                    aria-label="Navigasi utama"
                    className="hidden min-w-0 xl:block xl:justify-self-end min-[90rem]:justify-self-center"
                    onKeyDown={(event) => {
                        // Esc menutup dropdown yang terbuka lewat fokus keyboard.
                        if (event.key === 'Escape') (document.activeElement as HTMLElement | null)?.blur();
                    }}
                >
                    <ul className="flex items-center gap-0.5">
                        {site.menu.map((item, index) => (
                            <DesktopItem key={item.id} item={item} level={0} solid={solid} alignRight={index >= total - 3} isItemActive={isItemActive} />
                        ))}
                    </ul>
                </nav>

                <div className="flex shrink-0 items-center gap-2 justify-self-end">
                    <a
                        href={site.loginUrl}
                        className={cn(
                            'hidden h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold transition-[background-color,color,translate] duration-200 motion-safe:hover:-translate-y-px active:translate-y-0 motion-reduce:transition-none xl:inline-flex',
                            solid ? 'bg-primary text-white hover:bg-primary-hover' : 'bg-white text-primary hover:bg-gold hover:text-gold-foreground',
                        )}
                    >
                        <LogIn className="hidden size-4 min-[90rem]:block" aria-hidden />
                        Login
                    </a>
                    <button
                        type="button"
                        onClick={() => setDrawerOpen(true)}
                        aria-expanded={drawerOpen}
                        aria-controls="menu-ponsel"
                        className={cn(
                            'inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-colors ring-inset xl:hidden',
                            solid ? 'text-fg ring-line-strong hover:bg-surface-muted' : 'text-white ring-white/60 hover:bg-white/10',
                        )}
                    >
                        <Menu className="size-5" aria-hidden />
                        Menu
                    </button>
                </div>
            </div>

            <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} isItemActive={isItemActive} />
        </header>
    );
}

function Brand({ solid, onNavigate }: { solid: boolean; onNavigate?: () => void }) {
    const { app } = usePage<SitePageProps>().props;

    return (
        <Link href="/" onClick={onNavigate} className="flex min-h-11 min-w-0 shrink-0 items-center gap-2.5" aria-label="Beranda Pengadilan Negeri Gunung Sugih">
            <img src={app.logoSmall} alt="" width={129} height={160} className={cn('h-10 w-auto shrink-0 transition-[height] duration-300 motion-reduce:transition-none', solid ? 'xl:h-10' : 'xl:h-12')} />
            {/* Lockup editorial: garis pemisah tipis di kiri teks, eyebrow kecil, nama dua baris di layar sempit. */}
            <span className={cn('notranslate min-w-0 border-l pl-2.5 leading-none', solid ? 'border-line' : 'border-white/25')} translate="no">
                <span className={cn('block text-[10px] font-medium tracking-[0.14em] uppercase sm:text-[10.5px]', solid ? 'text-muted' : 'text-white/75')}>
                    <span className="min-[105rem]:hidden">Mahkamah Agung RI</span>
                    <span className="hidden min-[105rem]:inline">Mahkamah Agung Republik Indonesia</span>
                </span>
                <span className="mt-0.5 block font-display text-[14px] leading-[1.12] font-semibold tracking-tight sm:text-[15px]">
                    <span className="sm:hidden">
                        PN Gunung Sugih
                        <br />
                        Kelas IB
                    </span>
                    <span className="hidden sm:inline xl:hidden min-[105rem]:inline">Pengadilan Negeri Gunung Sugih Kelas IB</span>
                    {/* 1280–1679px (sampai 105rem): dua baris agar menu muat tanpa memotong nama. */}
                    <span className="hidden xl:block min-[105rem]:hidden">
                        Pengadilan Negeri
                        <br />
                        Gunung Sugih Kelas IB
                    </span>
                </span>
            </span>
        </Link>
    );
}

interface DesktopItemProps {
    item: SiteMenuItem;
    level: number;
    solid: boolean;
    alignRight: boolean;
    isItemActive: (item: SiteMenuItem) => boolean;
}

function DesktopItem({ item, level, solid, alignRight, isItemActive }: DesktopItemProps) {
    const hasChildren = item.children.length > 0;
    const active = isItemActive(item);
    const topLevel = level === 0;
    const childLevel = Math.min(level, LEVEL_SHOW.length - 1);

    // Menu aktif tanpa latar & tanpa perubahan bobot (lebar label tidak bergeser): warna + garis 2px di bawah label.
    const linkClass = topLevel
        ? cn(
              'relative inline-flex h-10 items-center gap-1 px-2 text-[13px] font-medium whitespace-nowrap transition-colors min-[90rem]:px-2.5 min-[90rem]:text-[14px]',
              active ? (solid ? 'text-primary' : 'text-gold') : solid ? 'text-fg/80 hover:text-fg' : 'text-white/90 hover:text-white',
          )
        : cn(
              'relative flex min-h-10 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[13px] leading-snug transition-colors',
              active
                  ? 'font-semibold text-primary before:absolute before:inset-y-2.5 before:left-1 before:w-0.5 before:rounded-full before:bg-primary'
                  : 'text-fg hover:bg-surface-muted/70 hover:text-primary',
          );

    return (
        <li className={cn('relative', LEVEL_GROUP[Math.min(level, LEVEL_GROUP.length - 1)])}>
            <SmartLink
                href={item.url}
                newTab={item.newTab}
                className={linkClass}
                data-active={active || undefined}
                aria-current={active && !hasChildren ? 'page' : undefined}
                aria-haspopup={hasChildren || undefined}
            >
                {topLevel ? (
                    <span
                        className={cn(
                            'relative after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-left after:rounded-full after:bg-current after:transition-transform after:duration-200 after:ease-out motion-reduce:after:transition-none',
                            // Hover/fokus: garis setengah tumbuh dari kiri; aktif: garis penuh.
                            active ? 'after:scale-x-100' : 'after:scale-x-0 group-hover/l0:after:scale-x-50 group-focus-within/l0:after:scale-x-50',
                        )}
                    >
                        <MaybeNoTranslate label={item.label} />
                    </span>
                ) : (
                    <span>
                        <MaybeNoTranslate label={item.label} />
                    </span>
                )}
                {hasChildren &&
                    (topLevel ? (
                        <ChevronDown className="size-3.5 shrink-0 opacity-70 transition-transform duration-200 group-hover/l0:rotate-180 group-focus-within/l0:rotate-180 motion-reduce:transition-none" aria-hidden />
                    ) : (
                        <ChevronRight className={cn('size-3.5 shrink-0 opacity-60', alignRight && 'rotate-180')} aria-hidden />
                    ))}
            </SmartLink>

            {hasChildren && (
                <div
                    className={cn(
                        // Hover-intent (buka 90ms, tutup ditahan 220ms, keyboard instan) diatur CSS .nav-flyout di site.css.
                        'nav-flyout invisible absolute z-10 opacity-0 transition-[opacity,translate,visibility] duration-150 ease-out motion-reduce:transition-none',
                        topLevel ? 'top-full translate-y-1.5 pt-2' : 'top-0 -mt-1.5',
                        topLevel ? (alignRight ? 'right-0' : 'left-0') : alignRight ? 'right-full translate-x-1.5 pr-2' : 'left-full -translate-x-1.5 pl-2',
                        LEVEL_SHOW[childLevel],
                    )}
                >
                    <ul className="nav-panel w-64 rounded-2xl bg-surface p-1.5 text-fg shadow-float ring-1 ring-line min-[90rem]:w-72">
                        {item.children.map((child) => (
                            <DesktopItem key={child.id} item={child} level={level + 1} solid={solid} alignRight={alignRight} isItemActive={isItemActive} />
                        ))}
                    </ul>
                </div>
            )}
        </li>
    );
}

/** Kumpulan id menu yang menjadi leluhur item aktif (dibuka otomatis di laci HP). */
function activeAncestors(items: SiteMenuItem[], isItemActive: (item: SiteMenuItem) => boolean, result = new Set<number>()): Set<number> {
    for (const item of items) {
        if (item.children.length > 0 && isItemActive(item)) {
            result.add(item.id);
            activeAncestors(item.children, isItemActive, result);
        }
    }
    return result;
}

function MobileDrawer({ open, onClose, isItemActive }: { open: boolean; onClose: () => void; isItemActive: (item: SiteMenuItem) => boolean }) {
    const { site } = usePage<SitePageProps>().props;
    const [expanded, setExpanded] = useState<Set<number>>(new Set());

    useEffect(() => {
        if (open) setExpanded(activeAncestors(site.menu, isItemActive));
    }, [open, site.menu, isItemActive]);

    const toggle = (id: number) =>
        setExpanded((previous) => {
            const next = new Set(previous);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });

    return (
        <Dialog open={open} onClose={onClose} className="relative z-[1250] xl:hidden">
            <DialogBackdrop transition className="fixed inset-0 bg-ink/55 transition-opacity duration-300 data-closed:opacity-0 motion-reduce:transition-none" />
            <DialogPanel
                id="menu-ponsel"
                transition
                aria-label="Menu navigasi"
                className="fixed inset-y-0 right-0 flex w-full max-w-[min(24rem,calc(100%-2.75rem))] flex-col bg-surface text-fg transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] data-closed:translate-x-full motion-reduce:transition-none"
            >
                <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
                    <Brand solid onNavigate={onClose} />
                    <button type="button" onClick={onClose} aria-label="Tutup menu" className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-muted hover:text-fg">
                        <X className="size-5" />
                    </button>
                </div>

                <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto overscroll-contain px-3 py-3 [scrollbar-gutter:stable]">
                    <MobileItems items={site.menu} level={0} expanded={expanded} onToggle={toggle} isItemActive={isItemActive} />
                </nav>

                <div className="shrink-0 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                    <a href={site.loginUrl} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-white hover:bg-primary-hover">
                        <LogIn className="size-4" aria-hidden />
                        Login
                    </a>
                </div>
            </DialogPanel>
        </Dialog>
    );
}

interface MobileItemsProps {
    items: SiteMenuItem[];
    level: number;
    expanded: Set<number>;
    onToggle: (id: number) => void;
    isItemActive: (item: SiteMenuItem) => boolean;
}

function MobileItems({ items, level, expanded, onToggle, isItemActive }: MobileItemsProps) {
    return (
        <ul className={cn('flex flex-col gap-0.5', level > 0 && 'mt-0.5 ml-3 border-l border-line pl-2')}>
            {items.map((item, index) => {
                const hasChildren = item.children.length > 0;
                const isOpen = expanded.has(item.id);
                const active = isItemActive(item);
                // Aktif tanpa latar: teks merah + bar kiri 2px pada item daun.
                const labelClass = cn(
                    'relative flex min-h-12 flex-1 items-center rounded-xl px-3 py-2 text-left leading-snug transition-colors',
                    level === 0 ? 'text-[15px] font-semibold' : 'text-sm font-medium',
                    active && !hasChildren
                        ? 'text-primary before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full before:bg-primary'
                        : active
                          ? 'text-primary'
                          : 'text-fg hover:bg-surface-muted',
                );

                return (
                    // Item level 0 muncul bertahap saat laci dibuka (.drawer-item di site.css, --i = urutan).
                    <li key={item.id} className={cn(level === 0 && 'drawer-item')} style={level === 0 ? ({ '--i': Math.min(index, 7) } as CSSProperties) : undefined}>
                        <div className="flex items-stretch gap-1">
                            {hasChildren && item.url === '#' ? (
                                <button type="button" onClick={() => onToggle(item.id)} aria-expanded={isOpen} className={labelClass}>
                                    <MaybeNoTranslate label={item.label} />
                                </button>
                            ) : (
                                <SmartLink href={item.url} newTab={item.newTab} className={labelClass} aria-current={active && !hasChildren ? 'page' : undefined}>
                                    <MaybeNoTranslate label={item.label} />
                                </SmartLink>
                            )}
                            {hasChildren && (
                                <button
                                    type="button"
                                    onClick={() => onToggle(item.id)}
                                    aria-expanded={isOpen}
                                    aria-label={`${isOpen ? 'Tutup' : 'Buka'} submenu ${item.label}`}
                                    className="flex size-12 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-surface-muted hover:text-fg"
                                >
                                    <ChevronDown className={cn('size-4 transition-transform motion-reduce:transition-none', isOpen && 'rotate-180')} aria-hidden />
                                </button>
                            )}
                        </div>
                        {hasChildren && isOpen && <MobileItems items={item.children} level={level + 1} expanded={expanded} onToggle={onToggle} isItemActive={isItemActive} />}
                    </li>
                );
            })}
        </ul>
    );
}
