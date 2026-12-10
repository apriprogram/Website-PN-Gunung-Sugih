import { Dialog, DialogBackdrop, DialogPanel } from '@headlessui/react';
import { Link, router, usePage } from '@inertiajs/react';
import { ArrowUpRight, CalendarDays, ChevronDown, ChevronRight, Clock, Mail, Menu, Phone, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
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
 * Navbar tiga lapis: strip info (jam layanan, WhatsApp, email) · baris identitas (logo, nama, pencarian, login)
 * · bar menu merah (sticky) dengan pill putih untuk menu aktif dan tombol emas Jadwal Sidang.
 * Di bawah 1280px: baris identitas sticky + tombol "Menu" membuka laci akordeon.
 */
export function SiteHeader() {
    const { site, app } = usePage<SitePageProps>().props;
    const isItemActive = useActiveMatcher();
    const [drawerOpen, setDrawerOpen] = useState(false);

    useEffect(() => router.on('navigate', () => setDrawerOpen(false)), []);

    // Bar merah desktop sudah menempel di atas (baris identitas tergulir) → tampilkan logo kecil di kiri menu.
    const redBar = useRef<HTMLDivElement>(null);
    const [stuck, setStuck] = useState(false);
    useEffect(() => {
        const onScroll = () => {
            const bar = redBar.current;
            if (bar) setStuck(bar.getBoundingClientRect().top <= 0 && window.scrollY > 40);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const total = site.menu.length;
    const hours = site.workHours[0];

    return (
        <>
            {/* Strip info atas. */}
            <div className="hidden border-b border-line bg-surface-muted text-[12px] text-muted md:block">
                <div className="mx-auto flex h-9 w-full max-w-[1520px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
                    <p className="truncate" translate="no">
                        {site.contact.address}
                    </p>
                    <ul className="flex shrink-0 items-center gap-5">
                        {hours && (
                            <li className="hidden items-center gap-1.5 lg:flex">
                                <Clock className="size-3.5" aria-hidden />
                                {hours.day}: {hours.time} WIB
                            </li>
                        )}
                        {site.contact.whatsappUrl && (
                            <li>
                                <a href={site.contact.whatsappUrl} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:text-primary">
                                    <Phone className="size-3.5" aria-hidden />
                                    WhatsApp PTSP
                                </a>
                            </li>
                        )}
                        {site.contact.email && (
                            <li>
                                <a href={`mailto:${site.contact.email}`} className="flex items-center gap-1.5 hover:text-primary">
                                    <Mail className="size-3.5" aria-hidden />
                                    {site.contact.email}
                                </a>
                            </li>
                        )}
                    </ul>
                </div>
            </div>

            {/* Baris identitas (sticky di HP/tablet). */}
            <div className="site-header sticky top-0 z-[1200] border-b border-line bg-white xl:static xl:z-auto xl:border-b-0">
                <div className="mx-auto flex h-14 sm:h-16 w-full max-w-[1520px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 xl:h-[84px]">
                    <Brand />

                    <div className="flex shrink-0 items-center gap-2.5">
                        <SearchBox className="hidden w-[22rem] lg:flex xl:hidden" />
                        <CultureBanner />
                        <button
                            type="button"
                            onClick={() => setDrawerOpen(true)}
                            aria-expanded={drawerOpen}
                            aria-controls="menu-ponsel"
                            aria-label="Buka menu"
                            className="inline-flex size-10 items-center justify-center text-fg transition-colors hover:text-primary xl:hidden"
                        >
                            <Menu className="size-5" aria-hidden />
                        </button>
                    </div>
                </div>
            </div>

            {/* Bar menu merah (desktop), menempel di atas saat digulir. */}
            <div ref={redBar} className="site-header sticky top-0 z-[1200] hidden bg-[linear-gradient(90deg,var(--primary-hover),var(--primary)_45%,var(--primary-hover))] text-white shadow-[0_6px_18px_-10px_rgb(18_1_0/.55)] xl:block" data-solid="false">
                <div className="mx-auto flex h-[52px] w-full max-w-[1520px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center">
                    <Link
                        href="/"
                        aria-label="Beranda Pengadilan Negeri Gunung Sugih"
                        tabIndex={stuck ? undefined : -1}
                        aria-hidden={!stuck}
                        className={cn(
                            'block shrink-0 overflow-hidden transition-[width,margin,opacity] duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none',
                            stuck ? 'mr-2 w-9 opacity-100' : 'pointer-events-none mr-0 w-0 opacity-0',
                        )}
                    >
                        <img
                            src={app.logoSmall}
                            alt=""
                            width={129}
                            height={160}
                            className={cn(
                                'h-9 w-auto transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none',
                                stuck ? 'translate-y-0 scale-100' : 'translate-y-6 scale-75',
                            )}
                        />
                    </Link>
                    <nav
                        aria-label="Navigasi utama"
                        className="min-w-0"
                        onKeyDown={(event) => {
                            // Esc menutup dropdown yang terbuka lewat fokus keyboard.
                            if (event.key === 'Escape') (document.activeElement as HTMLElement | null)?.blur();
                        }}
                    >
                        <ul className="flex items-center gap-0.5">
                            {site.menu.map((item, index) => (
                                <DesktopItem key={item.id} item={item} level={0} alignRight={index >= total - 2} isItemActive={isItemActive} />
                            ))}
                        </ul>
                    </nav>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                        <SearchBox className="hidden w-[15rem] min-[1400px]:flex 2xl:w-[18rem]" compact />
                        <Link
                            href="/pencarian"
                            aria-label="Cari di website"
                            title="Cari di website"
                            className="grid size-9 place-items-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/20 min-[1400px]:hidden"
                        >
                            <Search className="size-4" aria-hidden />
                        </Link>
                        <Link
                            href="/jadwal-sidang"
                            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-gold px-4 text-[12.5px] font-bold text-gold-foreground transition-[background-color,translate] duration-200 hover:bg-gold-strong motion-safe:hover:-translate-y-px"
                        >
                            <CalendarDays className="size-4" aria-hidden />
                            Jadwal Sidang
                            <ArrowUpRight className="size-3.5" aria-hidden />
                        </Link>
                    </div>
                </div>
            </div>

            <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} isItemActive={isItemActive} />
        </>
    );
}

/** Kotak pencarian (GET /pencarian?q=). */
export function SearchBox({ className, size = 'md', compact = false, inputId }: { className?: string; size?: 'md' | 'lg'; compact?: boolean; inputId?: string }) {
    const large = size === 'lg';
    const id = inputId ?? large ? 'cari-hero' : compact ? 'cari-nav' : 'cari-header';
    return (
        <form action="/pencarian" method="get" role="search" className={cn('relative items-center', className)}>
            <label htmlFor={id} className="sr-only">
                Cari di website
            </label>
            {!large && <Search className={cn('pointer-events-none absolute text-muted', compact ? 'left-3.5 size-4' : 'left-4 size-[18px]')} aria-hidden />}
            <input
                id={id}
                type="search"
                name="q"
                placeholder="Cari berita, pengumuman, layanan..."
                className={cn(
                    'w-full rounded-full bg-white text-fg placeholder:text-muted focus:outline-2 focus:outline-offset-2',
                    large
                        ? 'h-14 pr-16 pl-6 text-[15px] shadow-[0_10px_30px_rgb(20_0_0/.25)] focus:outline-gold'
                        : compact
                          ? 'h-9 pr-3 pl-10 text-[13px] focus:outline-gold'
                          : 'h-11 pr-4 pl-11 text-[14px] ring-1 ring-line-strong ring-inset focus:outline-primary',
                )}
            />
            {large && (
                <button type="submit" aria-label="Cari" className="absolute right-1.5 flex size-11 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover">
                    <Search className="size-[18px]" aria-hidden />
                </button>
            )}
        </form>
    );
}

/** Logo nilai budaya kerja (BerAKHLAK · #banggamelayanibangsa · SATRIA); disembunyikan bila file belum ada. */
function CultureBanner() {
    const [failed, setFailed] = useState(false);
    if (failed) return null;
    return (
        <img
            src="/images/berakhlak-satria.svg"
            alt="BerAKHLAK, #banggamelayanibangsa, SATRIA"
            onError={() => setFailed(true)}
            className="hidden h-[52px] w-auto xl:block 2xl:h-[58px]"
        />
    );
}

function Brand({ onNavigate }: { onNavigate?: () => void }) {
    const { app } = usePage<SitePageProps>().props;

    return (
        <Link href="/" onClick={onNavigate} className="flex min-h-11 min-w-0 shrink-0 items-center gap-2.5 sm:gap-3 xl:gap-4" aria-label="Beranda Pengadilan Negeri Gunung Sugih">
            <img src={app.logoSmall} alt="" width={129} height={160} className="h-8 w-auto shrink-0 sm:h-10 xl:h-[52px]" />
            <span className="notranslate min-w-0 leading-none" translate="no">
                <span className="block text-[9px] font-semibold tracking-[0.08em] text-muted uppercase sm:text-[11px] xl:text-[12px]">
                    <span className="sm:hidden">Mahkamah Agung RI</span>
                    <span className="hidden sm:inline">Mahkamah Agung Republik Indonesia</span>
                </span>
                <span className="mt-0.5 block font-display text-[13px] leading-[1.2] font-semibold tracking-tight text-fg uppercase sm:mt-1 sm:text-[16px] xl:text-[18px]">
                    <span className="sm:hidden">PN </span>
                    <span className="hidden sm:inline">Pengadilan Negeri </span>
                    <span className="text-primary">Gunung Sugih</span> Kelas IB
                </span>
            </span>
        </Link>
    );
}


interface DesktopItemProps {
    item: SiteMenuItem;
    level: number;
    alignRight: boolean;
    isItemActive: (item: SiteMenuItem) => boolean;
}

function DesktopItem({ item, level, alignRight, isItemActive }: DesktopItemProps) {
    const hasChildren = item.children.length > 0;
    const active = isItemActive(item);
    const topLevel = level === 0;
    const childLevel = Math.min(level, LEVEL_SHOW.length - 1);

    // Bar merah: menu aktif = pill putih bertulisan merah; lainnya putih dengan latar tipis saat hover.
    const linkClass = topLevel
        ? cn(
              'relative inline-flex h-9 items-center gap-1 rounded-full px-3.5 text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap transition-[background-color,color,box-shadow] duration-200',
              // Menu aktif tidak diberi gaya khusus (sama dengan menu lain).
              'text-white/90 hover:bg-white/12 hover:text-white group-focus-within/l0:bg-white/12',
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
                <span>
                    <MaybeNoTranslate label={item.label} />
                </span>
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
                            <DesktopItem key={child.id} item={child} level={level + 1} alignRight={alignRight} isItemActive={isItemActive} />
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
        <Dialog open={open} onClose={onClose} className="relative z-[1300] xl:hidden">
            <DialogBackdrop transition className="fixed inset-0 bg-ink/55 transition-opacity duration-300 data-closed:opacity-0 motion-reduce:transition-none" />
            <DialogPanel
                id="menu-ponsel"
                transition
                aria-label="Menu navigasi"
                className="fixed inset-y-0 right-0 flex w-full max-w-[min(24rem,calc(100%-2.75rem))] flex-col bg-surface text-fg transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] data-closed:translate-x-full motion-reduce:transition-none"
            >
                <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface-muted/60 pr-3 pl-4">
                    <div className="min-w-0 flex-1 overflow-hidden">
                        <Brand onNavigate={onClose} />
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup menu"
                        className="flex size-9 shrink-0 items-center justify-center rounded-full text-fg transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                        <X className="size-5" strokeWidth={2.25} />
                    </button>
                </div>

                <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto overscroll-contain px-3 py-2 [scrollbar-gutter:stable]">
                    <SearchBox compact inputId="cari-menu" className="mb-2 flex w-full px-1 pt-1 [&_input]:bg-surface-muted [&_input]:text-[12.5px] [&_input]:ring-1 [&_input]:ring-line [&_input]:ring-inset [&_input]:focus:outline-primary [&_svg]:left-4" />
                    <MobileItems items={site.menu} level={0} expanded={expanded} onToggle={toggle} isItemActive={isItemActive} />
                </nav>

                <div className="shrink-0 border-t border-line px-3 py-2.5">
                    <Link
                        href="/jadwal-sidang"
                        onClick={onClose}
                        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-gold text-[12.5px] font-semibold text-gold-foreground transition-colors hover:bg-gold-strong"
                    >
                        <CalendarDays className="size-3.5" aria-hidden /> Jadwal Sidang
                    </Link>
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
                    'relative flex min-h-10 flex-1 items-center rounded-xl px-3 py-2 text-left leading-snug transition-colors',
                    level === 0 ? 'text-[13px] font-semibold' : 'text-[12.5px] font-medium',
                    active && !hasChildren
                        ? 'text-primary before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full before:bg-primary'
                        : active
                          ? 'text-primary'
                          : 'text-fg hover:bg-surface-muted',
                );

                return (
                    // Item level 0 muncul bertahap saat laci dibuka (.drawer-item di site.css, --i = urutan).
                    <li key={item.id} className={cn(level === 0 && 'drawer-item border-b border-line/70 py-0.5 last:border-b-0')} style={level === 0 ? ({ '--i': Math.min(index, 7) } as CSSProperties) : undefined}>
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
                                    className="flex size-10 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-surface-muted hover:text-fg"
                                >
                                    <ChevronDown className={cn('size-4 transition-transform duration-300 motion-reduce:transition-none', isOpen && 'rotate-180')} aria-hidden />
                                </button>
                            )}
                        </div>
                        {hasChildren && (
                            <div
                                inert={!isOpen}
                                className={cn(
                                    'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none',
                                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                                )}
                            >
                                <div className="min-h-0 overflow-hidden">
                                    <MobileItems items={item.children} level={level + 1} expanded={expanded} onToggle={onToggle} isItemActive={isItemActive} />
                                </div>
                            </div>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}
