import { Link } from '@inertiajs/react';
import { Images } from 'lucide-react';

import { CoverImage } from '@/components/site/cover-image';
import { PageHero } from '@/components/site/page-hero';
import type { AlbumCard } from '@/components/site/types';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import SiteLayout from '@/layouts/site-layout';
import { formatNumber } from '@/lib/format';
import type { Paginated } from '@/types';

export default function GalleryIndex({ albums }: { albums: Paginated<AlbumCard> }) {
    return (
        <SiteLayout title="Galeri Foto" description="Dokumentasi kegiatan dan informasi visual Pengadilan Negeri Gunung Sugih.">
            <PageHero title="Galeri Foto" description="Dokumentasi kegiatan, sarana, dan informasi visual Pengadilan Negeri Gunung Sugih." breadcrumbs={[{ label: 'Galeri Foto' }]} />

            <section className="container-page py-12 sm:py-16">
                {albums.data.length === 0 ? (
                    <div className="card">
                        <EmptyState icon={<Images />} title="Belum ada album" description="Album foto akan tampil di sini." />
                    </div>
                ) : (
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
                        {albums.data.map((album) => (
                            <li key={album.id}>
                                <Link href={album.url} className="group block h-full">
                                    <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-surface-muted">
                                        <CoverImage src={album.cover} alt="" className="size-full transition-transform duration-500 group-hover:scale-[1.03]" />
                                    </div>
                                    <div className="pt-3">
                                        <h2 className="line-clamp-2 text-[13px] font-semibold text-fg group-hover:text-primary sm:text-sm">{album.name}</h2>
                                        <p className="mt-0.5 text-xs text-muted">{formatNumber(album.count)} foto</p>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
                <Pagination meta={albums.meta} className="mt-8" />
            </section>
        </SiteLayout>
    );
}
