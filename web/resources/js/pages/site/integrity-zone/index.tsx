import { ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';

import { PageHero } from '@/components/site/page-hero';
import { SectionNav } from '@/components/site/section-nav';
import type { SectionNav as SectionNavData } from '@/components/site/types';
import { HtmlContent } from '@/components/ui/html-content';
import SiteLayout from '@/layouts/site-layout';

interface Zone {
    id: number;
    name: string;
    slug: string;
    content: string;
}

interface Props {
    zones: Zone[];
    section: SectionNavData | null;
}

export default function IntegrityZoneIndex({ zones, section }: Props) {
    // Tautan dari beranda memakai #slug-area: gulir ke area tersebut setelah halaman tampil.
    useEffect(() => {
        const hash = window.location.hash.slice(1);
        if (hash) document.getElementById(hash)?.scrollIntoView();
    }, []);

    return (
        <SiteLayout title="Zona Integritas" description="Pembangunan Zona Integritas Pengadilan Negeri Gunung Sugih menuju WBK dan WBBM.">
            <PageHero
                title="Zona Integritas"
                description="Komitmen Pengadilan Negeri Gunung Sugih mewujudkan Wilayah Bebas dari Korupsi (WBK) dan Wilayah Birokrasi Bersih dan Melayani (WBBM)."
                breadcrumbs={[{ label: 'Reformasi Birokrasi' }, { label: 'Zona Integritas' }]}
            />

            <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[260px_minmax(0,1fr)] xl:gap-10">
                <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
                    <nav aria-label="Daftar area" className="card p-3">
                        <p className="px-3 pt-2 pb-2 text-[11px] font-semibold tracking-[0.14em] text-subtle uppercase">Area</p>
                        <ul className="flex flex-col gap-0.5">
                            {zones.map((zone) => (
                                <li key={zone.id}>
                                    <a href={`#${zone.slug}`} className="flex min-h-10 items-center rounded-xl px-3 text-[13px] font-medium text-fg transition-colors hover:bg-surface-muted hover:text-primary">
                                        {zone.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <SectionNav section={section} />
                </aside>

                <div className="flex min-w-0 flex-col gap-4">
                    {zones.map((zone, index) => (
                        <section key={zone.id} id={zone.slug} aria-labelledby={`judul-${zone.slug}`} className="card p-5 sm:p-7">
                            <div className="mb-3 flex items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft font-display text-sm font-semibold text-primary">
                                    {index + 1}
                                </span>
                                <h2 id={`judul-${zone.slug}`} className="font-display text-lg font-semibold text-fg sm:text-xl">
                                    {zone.name}
                                </h2>
                            </div>
                            {zone.content ? (
                                <HtmlContent html={zone.content} />
                            ) : (
                                <p className="flex items-center gap-2 text-sm text-muted">
                                    <ShieldCheck className="size-4" aria-hidden /> Dokumen area ini sedang disiapkan.
                                </p>
                            )}
                        </section>
                    ))}
                </div>
            </div>
        </SiteLayout>
    );
}
