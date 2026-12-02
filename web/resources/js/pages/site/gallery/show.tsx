import { ArrowLeft, Images } from 'lucide-react';

import { PhotoGrid } from '@/components/site/article-parts';
import { PageHero } from '@/components/site/page-hero';
import type { GalleryPhoto } from '@/components/site/types';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import SiteLayout from '@/layouts/site-layout';
import { formatNumber } from '@/lib/format';
import type { Paginated } from '@/types';

interface Props {
    album: { id: number; name: string; url: string };
    items: Paginated<GalleryPhoto>;
}

export default function GalleryShow({ album, items }: Props) {
    return (
        <SiteLayout title={album.name} description={`Album foto ${album.name} — Pengadilan Negeri Gunung Sugih.`}>
            <PageHero title={album.name} description={`${formatNumber(items.meta.total)} foto`} breadcrumbs={[{ label: 'Galeri Foto', url: '/galeri' }, { label: album.name }]} />

            <section className="container-page py-12 sm:py-16">
                {items.data.length === 0 ? (
                    <div className="card">
                        <EmptyState icon={<Images />} title="Album masih kosong" />
                    </div>
                ) : (
                    <PhotoGrid photos={items.data} title={album.name} />
                )}
                <Pagination meta={items.meta} className="mt-8" />
                <Button href="/galeri" variant="secondary" icon={<ArrowLeft className="size-4" />} className="mt-8">
                    Semua album
                </Button>
            </section>
        </SiteLayout>
    );
}
