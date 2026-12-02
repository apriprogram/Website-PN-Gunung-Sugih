import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Eye, FileText, Images, Megaphone, Newspaper, PlaySquare, Plus, Users } from 'lucide-react';

import { PageHeader } from '@/components/admin/page-header';
import { Badge, PublishBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { StatTile } from '@/components/ui/stat-tile';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/cn';
import { formatDate, formatLongDate, formatNumber, relativeTime } from '@/lib/format';
import type { PageProps } from '@/types';

interface Props {
    stats: {
        news: number;
        newsPublished: number;
        announcements: number;
        pages: number;
        pagesPublished: number;
        employees: number;
        albums: number;
        videos: number;
    };
    visitors: { total: number; today: number; online: number; history: { date: string; label: string; count: number }[] };
    monthly: { month: string; label: string; count: number }[];
    latestPosts: { id: number; title: string; category: string | null; status: number; date: string | null; image: string | null; hits: number }[];
    latestAnnouncements: { id: number; title: string; category: string; status: number; date: string | null }[];
    activities: { id: number; activity: string; module: string | null; user: string; at: string | null }[];
}

export default function Dashboard({ stats, visitors, monthly, latestPosts, latestAnnouncements, activities }: PageProps<Props>) {
    const { auth } = usePage<PageProps>().props;
    const firstName = auth.user?.name.split(' ')[0] ?? 'Admin';

    return (
        <AdminLayout title="Dashboard" breadcrumbs={[{ label: 'Dashboard' }]}>
            <PageHeader
                eyebrow={formatLongDate(new Date())}
                title={`Halo, ${firstName}`}
                description="Ringkasan konten dan kunjungan website Pengadilan Negeri Gunung Sugih."
                actions={
                    <>
                        <Button variant="secondary" href={route('admin.announcements.create')} icon={<Megaphone className="size-4" />}>
                            Pengumuman
                        </Button>
                        <Button variant="secondary" href={route('admin.pages.index')} icon={<FileText className="size-4" />}>
                            Halaman
                        </Button>
                        <Button variant="dark" href={route('admin.posts.create')} icon={<Plus className="size-4" />}>
                            Tulis berita
                        </Button>
                    </>
                }
            />

            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
                <StatTile label="Berita & artikel" value={stats.news} caption={`${formatNumber(stats.newsPublished)} terbit`} icon={<Newspaper />} href={route('admin.posts.index')} />
                <StatTile label="Pengumuman" value={stats.announcements} caption="Semua kategori pengumuman" icon={<Megaphone />} tone="gold" href={route('admin.announcements.index')} />
                <StatTile label="Halaman" value={stats.pages} caption={`${formatNumber(stats.pagesPublished)} terbit`} icon={<FileText />} tone="info" href={route('admin.pages.index')} />
                <StatTile label="Pegawai" value={stats.employees} caption={`${stats.albums} album · ${stats.videos} video`} icon={<Users />} tone="success" href={route('admin.employees.index')} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <CardHeader title="Publikasi 12 bulan" description="Jumlah berita & artikel per bulan berdasarkan tanggal posting." />
                    <CardBody>
                        <BarChart data={monthly} />
                    </CardBody>
                </Card>

                <VisitorCard visitors={visitors} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <CardHeader
                        title="Berita terbaru"
                        description="Enam berita & artikel terakhir"
                        actions={
                            <Link href={route('admin.posts.index')} className="inline-flex items-center gap-1 text-[13px] font-semibold text-fg hover:text-primary">
                                Semua <ArrowRight className="size-4" />
                            </Link>
                        }
                    />
                    <CardBody className="pt-4">
                        {latestPosts.length === 0 ? (
                            <EmptyState title="Belum ada berita" />
                        ) : (
                            <ul className="divide-y divide-line">
                                {latestPosts.map((post) => (
                                    <li key={post.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                                        <Thumb src={post.image} />
                                        <div className="min-w-0 flex-1">
                                            <Link href={route('admin.posts.edit', post.id)} className="line-clamp-2 text-sm font-medium text-fg hover:text-primary">
                                                {post.title}
                                            </Link>
                                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                                                <span>{formatDate(post.date)}</span>
                                                <span aria-hidden>·</span>
                                                <span>{post.category ?? 'Berita'}</span>
                                                <span aria-hidden>·</span>
                                                <span className="inline-flex items-center gap-1">
                                                    <Eye className="size-3" /> {formatNumber(post.hits)}
                                                </span>
                                            </p>
                                        </div>
                                        <PublishBadge status={post.status} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardBody>
                </Card>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Pengumuman terbaru" />
                        <CardBody className="pt-4">
                            {latestAnnouncements.length === 0 ? (
                                <EmptyState title="Belum ada pengumuman" className="py-8" />
                            ) : (
                                <ul className="flex flex-col gap-3">
                                    {latestAnnouncements.map((item) => (
                                        <li key={item.id}>
                                            <Link href={route('admin.announcements.edit', item.id)} className="line-clamp-2 text-[13px] font-medium text-fg hover:text-primary">
                                                {item.title}
                                            </Link>
                                            <div className="mt-1 flex items-center gap-2">
                                                <Badge tone="gold">{item.category}</Badge>
                                                <span className="text-xs text-muted">{formatDate(item.date)}</span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardBody>
                    </Card>

                    <QuickActions />
                </div>
            </div>

            <Card className="mt-5">
                <CardHeader
                    title="Aktivitas terakhir"
                    actions={
                        <Link href={route('admin.activities.index')} className="inline-flex items-center gap-1 text-[13px] font-semibold text-fg hover:text-primary">
                            Log lengkap <ArrowRight className="size-4" />
                        </Link>
                    }
                />
                <CardBody className="pt-4">
                    {activities.length === 0 ? (
                        <EmptyState title="Belum ada aktivitas" className="py-8" />
                    ) : (
                        <ol className="relative flex flex-col gap-4 border-l border-line pl-5">
                            {activities.map((item) => (
                                <li key={item.id} className="relative">
                                    <span aria-hidden className="absolute top-1.5 -left-[25px] size-2.5 rounded-full bg-primary ring-4 ring-surface" />
                                    <p className="text-[13px] text-fg">
                                        <span className="font-semibold">{item.user}</span> · {item.activity}
                                    </p>
                                    <p className="text-xs text-muted">
                                        {relativeTime(item.at)}
                                        {item.module ? ` · ${item.module}` : ''}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    )}
                </CardBody>
            </Card>
        </AdminLayout>
    );
}

function Thumb({ src }: { src: string | null }) {
    return (
        <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-muted text-subtle">
            {src ? <img src={src} alt="" loading="lazy" className="size-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} /> : <Newspaper className="size-5" />}
        </span>
    );
}

function BarChart({ data }: { data: { label: string; count: number }[] }) {
    const max = Math.max(1, ...data.map((d) => d.count));
    const total = data.reduce((sum, d) => sum + d.count, 0);

    return (
        <div>
            <div className="mb-5 inline-flex flex-col rounded-2xl bg-surface-muted px-4 py-2.5">
                <span className="text-xs text-muted">Total 12 bulan</span>
                <span className="text-xl font-semibold text-fg tabular-nums">{formatNumber(total)}</span>
            </div>
            <div className="flex h-48 items-end gap-1.5 sm:gap-3" role="img" aria-label="Grafik publikasi berita per bulan">
                {data.map((item, index) => (
                    <div key={`${item.label}-${index}`} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                        <span className="text-[11px] font-medium text-muted tabular-nums opacity-0 transition-opacity group-hover:opacity-100">{item.count}</span>
                        <div
                            className={cn('w-full max-w-7 rounded-full transition-colors', index === data.length - 1 ? 'bg-primary' : 'bg-primary/25 group-hover:bg-primary/50')}
                            style={{ height: `${Math.max(4, (item.count / max) * 100)}%` }}
                        />
                        <span className="text-[11px] text-muted">{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function VisitorCard({ visitors }: { visitors: Props['visitors'] }) {
    const max = Math.max(1, ...visitors.history.map((d) => d.count));
    const points = visitors.history.map((d, i) => `${(i / Math.max(1, visitors.history.length - 1)) * 100},${100 - (d.count / max) * 85}`).join(' ');

    return (
        <div className="relative overflow-hidden rounded-card bg-ink p-5 text-white sm:p-6">
            <div aria-hidden className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-primary/50 blur-3xl" />
            <div className="relative">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">Statistik situs</p>
                <p className="mt-3 text-xs text-white/60">Total kunjungan</p>
                <p className="text-[32px] leading-none font-semibold tabular-nums">{formatNumber(visitors.total)}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-2xl bg-white/[0.07] px-3 py-2.5">
                        <p className="text-[11px] text-white/60">Hari ini</p>
                        <p className="text-lg font-semibold tabular-nums">{formatNumber(visitors.today)}</p>
                    </div>
                    <div className="rounded-2xl bg-white/[0.07] px-3 py-2.5">
                        <p className="text-[11px] text-white/60">Online</p>
                        <p className="text-lg font-semibold tabular-nums">{formatNumber(visitors.online)}</p>
                    </div>
                </div>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="mt-5 h-24 w-full" aria-label="Pengunjung 7 hari terakhir" role="img">
                    <polyline points={points} fill="none" stroke="var(--gold)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                </svg>
                <div className="mt-1 flex justify-between text-[10px] text-white/50">
                    {visitors.history.map((d) => (
                        <span key={d.date}>{d.label}</span>
                    ))}
                </div>
            </div>
        </div>
    );
}

function QuickActions() {
    const actions = [
        { label: 'Tambah pegawai', hint: 'Data & foto pegawai', href: route('admin.employees.create'), icon: Users },
        { label: 'Unggah foto galeri', hint: 'Album kegiatan pengadilan', href: route('admin.albums.index'), icon: Images },
        { label: 'Tambah video', hint: 'Video YouTube resmi', href: route('admin.videos.create'), icon: PlaySquare },
    ];

    return (
        <div className="relative overflow-hidden rounded-card bg-ink p-5 text-white">
            <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-10 size-48 rounded-full bg-gold-strong/15 blur-3xl" />
            <p className="relative text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase">Aksi cepat</p>
            <ul className="relative mt-3 flex flex-col gap-2">
                {actions.map(({ label, hint, href, icon: Icon }) => (
                    <li key={label}>
                        <Link href={href} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3 transition-colors hover:bg-white/[0.1]">
                            <span className="flex size-9 items-center justify-center rounded-full bg-white/10 text-gold">
                                <Icon className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[13px] font-semibold">{label}</span>
                                <span className="block truncate text-xs text-white/55">{hint}</span>
                            </span>
                            <ArrowRight className="size-4 text-white/40" />
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
