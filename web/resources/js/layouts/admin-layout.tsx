import { Dialog, DialogBackdrop, DialogPanel, Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, ExternalLink, LogOut, Menu as MenuIcon, Moon, Sun, UserRound, X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { useEffect, useState } from 'react';

import { adminNavigation, isNavActive, siteSettingNavigation, type NavItem } from '@/components/admin/navigation';
import { Avatar } from '@/components/ui/avatar';
import { FlashToaster } from '@/components/ui/flash-toaster';
import { IconButton } from '@/components/ui/icon-button';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/cn';
import type { SharedProps } from '@/types';

export interface Breadcrumb {
    label: string;
    href?: string;
}

interface Props {
    title: string;
    breadcrumbs?: Breadcrumb[];
    children: ReactNode;
}

/**
 * Layout panel admin (gaya BISA-PNS): sidebar gelap terpisah + topbar breadcrumb.
 * Isi halaman diawali <PageHeader>.
 */
export default function AdminLayout({ title, breadcrumbs = [], children }: Props) {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const { theme, toggle } = useTheme();
    const inSiteSetting = siteSettingNavigation.some((group) => group.items.some((item) => isNavActive(item.match)));

    useEffect(() => router.on('navigate', () => setDrawerOpen(false)), []);

    return (
        <div className="min-h-svh bg-canvas">
            <Head title={title} />

            <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] p-3 lg:block">
                <Sidebar />
            </aside>

            <Dialog open={drawerOpen} onClose={setDrawerOpen} className="relative z-50 lg:hidden">
                <DialogBackdrop transition className="fixed inset-0 bg-ink/40 transition-opacity data-closed:opacity-0" />
                <DialogPanel
                    transition
                    className="fixed inset-y-0 left-0 w-[280px] max-w-[85vw] p-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] transition-transform data-closed:-translate-x-full"
                >
                    <Sidebar onClose={() => setDrawerOpen(false)} />
                </DialogPanel>
            </Dialog>

            <div className="lg:pl-[264px]">
                <header className="sticky top-0 z-20 border-b border-line bg-canvas/90 backdrop-blur supports-[backdrop-filter]:bg-canvas/75">
                    <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
                        <IconButton label="Buka menu" icon={<MenuIcon />} size="md" bordered className="lg:hidden" onClick={() => setDrawerOpen(true)} />
                        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
                            <ol className="flex items-center gap-2 truncate text-sm">
                                <li className="hidden sm:block">
                                    <Link href={route('admin.dashboard')} className="text-muted hover:text-fg">
                                        Admin
                                    </Link>
                                </li>
                                {breadcrumbs.map((crumb, index) => (
                                    <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-2">
                                        <span className="hidden text-subtle sm:inline" aria-hidden>
                                            /
                                        </span>
                                        {crumb.href && index < breadcrumbs.length - 1 ? (
                                            <Link href={crumb.href} className="truncate text-muted hover:text-fg">
                                                {crumb.label}
                                            </Link>
                                        ) : (
                                            <span className="truncate font-semibold text-fg" aria-current="page">
                                                {crumb.label}
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        </nav>
                        <div className="flex items-center gap-1.5">
                            <span className="hidden items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success md:inline-flex">
                                <span className="size-1.5 rounded-full bg-success" /> Sistem aktif
                            </span>
                            <IconButton label="Lihat website" icon={<ExternalLink />} size="md" onClick={() => window.open('/', '_blank', 'noopener')} />
                            <IconButton label={theme === 'dark' ? 'Mode terang' : 'Mode gelap'} icon={theme === 'dark' ? <Sun /> : <Moon />} size="md" onClick={toggle} />
                            <ProfileMenu />
                        </div>
                    </div>
                </header>

                <main className="px-4 pt-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-8 lg:px-8">
                    {inSiteSetting ? (
                        <div className="grid gap-6 xl:grid-cols-[232px_minmax(0,1fr)] xl:gap-8">
                            <SiteSettingNav />
                            <div className="min-w-0">{children}</div>
                        </div>
                    ) : (
                        children
                    )}
                </main>
            </div>

            <FlashToaster />
        </div>
    );
}

/**
 * Sub-navigasi "Site Setting": panel tab vertikal berkelompok di kiri konten (≥ 1280px, menempel saat digulir);
 * di layar lebih kecil menjadi bilah tab horizontal yang bisa digeser.
 */
function SiteSettingNav() {
    return (
        <nav aria-label="Site Setting" className="xl:sticky xl:top-24 xl:self-start">
            <div className="mb-3 hidden px-1 xl:block">
                <p className="font-display text-base font-semibold text-fg">Site Setting</p>
                <p className="text-xs text-muted">Atur isi setiap bagian website.</p>
            </div>
            <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 xl:mx-0 xl:flex-col xl:gap-0 xl:overflow-visible xl:rounded-[20px] xl:bg-surface xl:p-3 xl:ring-1 xl:ring-line">
                {siteSettingNavigation.map((group) => (
                    <div key={group.label} className="contents xl:mt-3 xl:block xl:first:mt-0">
                        <p className="hidden px-3 pt-1 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-subtle uppercase xl:block">{group.label}</p>
                        {group.items.map((item) => {
                            const active = isNavActive(item.match);
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.route}
                                    href={route(item.route)}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        'flex h-10 shrink-0 items-center gap-2.5 rounded-xl px-3 text-[13px] font-medium whitespace-nowrap transition-colors',
                                        active ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-surface-muted hover:text-fg max-xl:bg-surface max-xl:ring-1 max-xl:ring-line',
                                    )}
                                >
                                    <Icon className={cn('size-[17px] shrink-0', active ? 'text-primary' : 'text-subtle')} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </div>
        </nav>
    );
}

function Sidebar({ onClose }: { onClose?: () => void }) {
    const { app } = usePage<SharedProps>().props;

    return (
        <div className="relative flex h-full flex-col overflow-hidden rounded-[22px] bg-ink text-white">
            {/* Glow brand dari hero: merah pengadilan + emas, lembut. */}
            <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-primary/45 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-20 size-56 rounded-full bg-gold-strong/15 blur-3xl" />

            <div className="relative flex items-center gap-3 px-5 pt-5 pb-4">
                <img src={app.logoSmall} alt="" className="h-11 w-auto" />
                <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[15px] leading-tight font-semibold">PN Gunung Sugih</p>
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-gold/80 uppercase">Panel Admin</p>
                </div>
                {onClose && <IconButton label="Tutup menu" icon={<X />} tone="onDark" onClick={onClose} />}
            </div>

            <nav aria-label="Menu admin" className="no-scrollbar relative flex-1 overflow-y-auto px-3 pb-4">
                {adminNavigation.map((group) => (
                    <div key={group.label} className="mt-4 first:mt-1">
                        <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">{group.label}</p>
                        <ul className="flex flex-col gap-0.5">
                            {group.items.map((item) => {
                                const active = isNavActive(item.match);
                                const Icon = item.icon;
                                return (
                                    <li key={item.route}>
                                        <SidebarLink
                                            item={item}
                                            aria-current={active ? 'page' : undefined}
                                            className={cn(
                                                'relative flex h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-colors',
                                                active ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/5 hover:text-white',
                                            )}
                                        >
                                            {active && <span aria-hidden className="absolute top-2 bottom-2 -left-3 w-1 rounded-r-full bg-gold" />}
                                            <Icon className={cn('size-[18px] shrink-0', active ? 'text-gold' : 'text-white/50')} />
                                            <span className="truncate">{item.label}</span>
                                            {item.external && <ExternalLink aria-hidden className="ml-auto size-3.5 shrink-0 text-white/35" />}
                                        </SidebarLink>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <SidebarUser />
        </div>
    );
}

/** Tautan sidebar: Inertia Link, atau <a> tab baru untuk menu eksternal (Media Drive). */
function SidebarLink({ item, ...props }: { item: NavItem } & Pick<ComponentProps<'a'>, 'className' | 'aria-current' | 'children'>) {
    if (item.external) {
        return <a href={route(item.route)} target="_blank" rel="noopener" {...props} />;
    }
    return <Link href={route(item.route)} {...props} />;
}

function SidebarUser() {
    const { auth } = usePage<SharedProps>().props;
    if (!auth.user) return null;

    return (
        <div className="relative m-3 mt-0 flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3">
            <Avatar name={auth.user.name} src={auth.user.photo} size="md" />
            <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold">{auth.user.name}</p>
                <p className="truncate text-[11px] text-white/50">{auth.user.email}</p>
            </div>
            <Link
                href={route('admin.logout')}
                method="post"
                as="button"
                aria-label="Keluar"
                title="Keluar"
                className="flex size-9 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            >
                <LogOut className="size-4" />
            </Link>
        </div>
    );
}

function ProfileMenu() {
    const { auth } = usePage<SharedProps>().props;
    if (!auth.user) return null;

    return (
        <Menu>
            <MenuButton className="ml-1 flex items-center gap-2 rounded-full bg-surface py-1 pr-3 pl-1 ring-1 ring-line ring-inset hover:bg-surface-muted max-sm:pr-1">
                <Avatar name={auth.user.name} src={auth.user.photo} size="sm" />
                <span className="hidden max-w-32 truncate text-[13px] font-semibold text-fg sm:inline">{auth.user.name}</span>
                <ChevronDown className="hidden size-4 text-muted sm:inline" />
            </MenuButton>
            <MenuItems
                anchor="bottom end"
                transition
                className="z-50 w-56 rounded-xl bg-surface p-1 shadow-float ring-1 ring-line [--anchor-gap:8px] focus:outline-none data-closed:scale-95 data-closed:opacity-0"
            >
                <div className="px-3 py-2">
                    <p className="truncate text-[13px] font-semibold text-fg">{auth.user.name}</p>
                    <p className="truncate text-xs text-muted">{auth.user.email}</p>
                </div>
                <div className="my-1 h-px bg-line" />
                <MenuItem>
                    <Link href={route('admin.profile.edit')} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-fg data-focus:bg-surface-muted">
                        <UserRound className="size-4" /> Profil & password
                    </Link>
                </MenuItem>
                <MenuItem>
                    <Link
                        href={route('admin.logout')}
                        method="post"
                        as="button"
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-danger data-focus:bg-danger-soft"
                    >
                        <LogOut className="size-4" /> Keluar
                    </Link>
                </MenuItem>
            </MenuItems>
        </Menu>
    );
}
