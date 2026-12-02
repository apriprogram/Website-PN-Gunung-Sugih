import { Newspaper } from 'lucide-react';

import { ListToolbar } from '@/components/site/list-toolbar';
import { PageHero } from '@/components/site/page-hero';
import { NewsCard } from '@/components/site/post-items';
import type { CategoryOption, PostCard } from '@/components/site/types';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { useQueryFilters } from '@/hooks/use-query-filters';
import SiteLayout from '@/layouts/site-layout';
import type { Paginated } from '@/types';

interface Props {
    posts: Paginated<PostCard>;
    filters: { q: string; kategori: string };
    categories: CategoryOption[];
    total: number;
}

export default function NewsIndex({ posts, filters: initial, categories, total }: Props) {
    const { filters, setFilter } = useQueryFilters('/berita', initial);
    const active = categories.find((category) => String(category.value) === filters.kategori);
    const title = active ? active.label : 'Berita & Artikel';

    return (
        <SiteLayout title={title} description="Berita kegiatan dan artikel hukum terbaru dari Pengadilan Negeri Gunung Sugih.">
            <PageHero title={title} description="Informasi kegiatan, layanan, dan artikel hukum terbaru dari Pengadilan Negeri Gunung Sugih." breadcrumbs={[{ label: 'Berita' }]} />

            <section className="container-page py-12 sm:py-16">
                <ListToolbar
                    tabs={[{ value: '', label: 'Semua', count: total }, ...categories.map((category) => ({ value: String(category.value), label: category.label, count: category.count }))]}
                    tabLabel="Jenis tulisan"
                    activeTab={filters.kategori}
                    onTabChange={(value) => setFilter('kategori', value)}
                    search={filters.q}
                    onSearchChange={(value) => setFilter('q', value, true)}
                    placeholder="Cari judul atau isi berita…"
                />

                {posts.data.length === 0 ? (
                    <div className="card">
                        <EmptyState icon={<Newspaper />} title="Berita tidak ditemukan" description={filters.q ? `Tidak ada berita yang cocok dengan "${filters.q}".` : 'Belum ada berita pada kategori ini.'} />
                    </div>
                ) : (
                    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.data.map((post, index) => (
                            <NewsCard key={post.id} post={post} headingLevel="h2" priority={index < 3} />
                        ))}
                    </div>
                )}

                <Pagination meta={posts.meta} className="mt-8" />
            </section>
        </SiteLayout>
    );
}
