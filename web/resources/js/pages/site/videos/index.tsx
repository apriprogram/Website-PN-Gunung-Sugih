import { PlaySquare } from 'lucide-react';
import { useState } from 'react';

import { ListToolbar } from '@/components/site/list-toolbar';
import { VideoModal } from '@/components/site/overlays';
import { PageHero } from '@/components/site/page-hero';
import type { VideoItem } from '@/components/site/types';
import { VideoCard } from '@/components/site/video-items';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { useQueryFilters } from '@/hooks/use-query-filters';
import SiteLayout from '@/layouts/site-layout';
import type { Paginated } from '@/types';

interface Props {
    videos: Paginated<VideoItem>;
    filters: { q: string };
}

export default function VideosIndex({ videos, filters: initial }: Props) {
    const { filters, setFilter } = useQueryFilters('/video', initial);
    const [playing, setPlaying] = useState<VideoItem | null>(null);

    return (
        <SiteLayout title="Video" description="Video kegiatan dan sosialisasi layanan Pengadilan Negeri Gunung Sugih.">
            <PageHero title="Video" description="Dokumentasi kegiatan dan sosialisasi layanan Pengadilan Negeri Gunung Sugih." breadcrumbs={[{ label: 'Video' }]} />

            <section className="container-page py-12 sm:py-16">
                <ListToolbar search={filters.q} onSearchChange={(value) => setFilter('q', value, true)} placeholder="Cari judul video…" total={videos.meta.total} unit="video" />

                {videos.data.length === 0 ? (
                    <div className="card">
                        <EmptyState icon={<PlaySquare />} title="Video tidak ditemukan" />
                    </div>
                ) : (
                    <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {videos.data.map((video) => (
                            <VideoCard key={video.id} video={video} onPlay={setPlaying} />
                        ))}
                    </div>
                )}
                <Pagination meta={videos.meta} className="mt-8" />
            </section>

            <VideoModal video={playing} onClose={() => setPlaying(null)} />
        </SiteLayout>
    );
}
