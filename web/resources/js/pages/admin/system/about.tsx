import { Layers, Server, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import AdminLayout from '@/layouts/admin-layout';

const DEVELOPER_WA = 'https://wa.me/6282181361433';

const STRUCTURE: { name: string; path: string; description: string }[] = [
    { name: 'Website publik', path: '/', description: 'Beranda, berita, pengumuman, halaman profil & layanan, galeri, video, jadwal sidang, FAQ, kontak, dan pencarian.' },
    { name: 'Panel admin', path: '/admin', description: 'Satu-satunya tempat mengelola seluruh isi website. Hanya bisa diakses pengguna yang sudah login.' },
    { name: 'Server media', path: 'media.pn-gunungsugih.go.id', description: 'Menyimpan foto & dokumen (berita, pengumuman, pegawai, slide, galeri). Database hanya menyimpan nama filenya.' },
    { name: 'Database utama', path: 'pngs_webpn', description: 'Data konten website: berita, halaman, menu, pegawai, galeri, pengguna, dan log aktivitas.' },
    { name: 'Database SIPP', path: 'pngs_sipp', description: 'Dibaca saja (read-only) untuk menampilkan jadwal sidang di website.' },
];

const FEATURES: { group: string; items: string[] }[] = [
    { group: 'Konten', items: ['Berita & Artikel', 'Pengumuman beserta lampiran', 'Halaman statis dengan lampiran dokumen', 'Editor isi dengan unggah foto, atur ukuran & letak gambar'] },
    { group: 'Media & SDM', items: ['Data pegawai & kategori', 'Slide beranda (hero)', 'Galeri foto: popup, maklumat, background hero, sidebar, survei', 'Video YouTube'] },
    { group: 'Informasi publik', items: ['FAQ', 'Layanan kontak & WhatsApp', 'Zona Integritas', 'Media sosial'] },
    { group: 'Pengaturan', items: ['Menu navigasi website', 'Pengguna & hak akses', 'Log aktivitas (jejak perubahan data)', 'Profil & ganti password'] },
    { group: 'Website publik', items: ['Jadwal sidang dari SIPP', 'Pencarian', 'Alih bahasa (Google Translate)', 'Statistik pengunjung', 'Alamat website lama tetap berfungsi (redirect)'] },
];

const STACK = ['Laravel 12 (PHP 8.2+)', 'Inertia.js 2', 'React 19 + TypeScript', 'Tailwind CSS 4', 'MySQL / MariaDB', 'Hosting cPanel + Cloudflare'];

/** Halaman "Tentang": struktur website, daftar fitur, dan informasi pengembang. */
export default function About() {
    return (
        <AdminLayout title="Tentang" breadcrumbs={[{ label: 'Tentang' }]}>
            <PageHeader title="Tentang Website" description="Struktur, fitur, dan pengembang website resmi Pengadilan Negeri Gunung Sugih Kelas IB." />

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
                <div className="flex min-w-0 flex-col gap-5">
                    <Card>
                        <CardHeader title={<SectionTitle icon={<Layers />}>Struktur website</SectionTitle>} />
                        <CardBody className="pt-2">
                            <ol className="divide-y divide-line">
                                {STRUCTURE.map((item, index) => (
                                    <li key={item.name} className="flex gap-4 py-4 first:pt-2 last:pb-0">
                                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-[13px] font-semibold text-primary">{index + 1}</span>
                                        <div className="min-w-0">
                                            <p className="flex flex-wrap items-baseline gap-x-2 font-display font-semibold text-fg">
                                                {item.name}
                                                <span className="text-[12px] font-medium text-subtle">{item.path}</span>
                                            </p>
                                            <p className="mt-1 text-[13px] leading-relaxed text-muted">{item.description}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader title={<SectionTitle icon={<Sparkles />}>Fitur</SectionTitle>} />
                        <CardBody className="grid gap-6 pt-2 sm:grid-cols-2">
                            {FEATURES.map((feature) => (
                                <section key={feature.group}>
                                    <h3 className="mb-2 text-[11px] font-semibold tracking-wide text-subtle uppercase">{feature.group}</h3>
                                    <ul className="flex flex-col gap-1.5">
                                        {feature.items.map((item) => (
                                            <li key={item} className="flex gap-2 text-[13px] text-fg">
                                                <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full bg-gold" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            ))}
                        </CardBody>
                    </Card>
                </div>

                <div className="flex flex-col gap-5">
                    <Card>
                        <CardHeader title="Developer" description="Klik logo untuk menghubungi lewat WhatsApp." />
                        <CardBody className="flex flex-col items-center gap-4 pt-2 text-center">
                            <a
                                href={DEVELOPER_WA}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Hubungi developer Arival Studio lewat WhatsApp"
                                className="block w-full rounded-xl bg-surface-muted px-6 py-7 transition-colors hover:bg-primary/10"
                            >
                                <img src="/assets/images/arrival-studio-logo.svg" alt="Arival Studio" className="mx-auto h-auto w-full max-w-72 dark:invert" />
                            </a>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader title={<SectionTitle icon={<Server />}>Teknologi</SectionTitle>} />
                        <CardBody className="flex flex-wrap gap-2 pt-2">
                            {STACK.map((item) => (
                                <span key={item} className="rounded-full bg-surface-muted px-3 py-1 text-[12px] font-medium text-fg">
                                    {item}
                                </span>
                            ))}
                        </CardBody>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}

function SectionTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <span className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:text-primary">
            {icon}
            {children}
        </span>
    );
}
