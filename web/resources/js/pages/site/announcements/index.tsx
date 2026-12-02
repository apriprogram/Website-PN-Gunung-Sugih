import { Megaphone } from 'lucide-react';

import { ListToolbar } from '@/components/site/list-toolbar';
import { PageHero } from '@/components/site/page-hero';
import { AnnouncementRow } from '@/components/site/post-items';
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

export default function AnnouncementsIndex({ posts, filters: initial, categories, total }: Props) {
    const { filters, setFilter } = useQueryFilters('/pengumuman', initial);
    const active = categories.find((category) => String(category.value) === filters.kategori);

    return (
        <SiteLayout title={active ? `Pengumuman ${active.label}` : 'Pengumuman'} description="Pengumuman resmi Pengadilan Negeri Gunung Sugih: panggilan, lelang, penerimaan pegawai, dan informasi lainnya.">
            <PageHero
                title={active ? active.label : 'Pengumuman'}
                description="Panggilan sidang, lelang, penerimaan pegawai, dan pengumuman resmi lainnya."
                breadcrumbs={active ? [{ label: 'Pengumuman', url: '/pengumuman' }, { label: active.label }] : [{ label: 'Pengumuman' }]}
            />

            <section className="container-page py-12 sm:py-16">
                <ListToolbar
                    tabs={[{ value: '', label: 'Semua', count: total }, ...categories.map((category) => ({ value: String(category.value), label: category.label, count: category.count }))]}
                    tabLabel="Kategori pengumuman"
                    activeTab={filters.kategori}
                    onTabChange={(value) => setFilter('kategori', value)}
                    search={filters.q}
                    onSearchChange={(value) => setFilter('q', value, true)}
                    placeholder="Cari pengumuman…"
                />

                <div className="card p-2 sm:p-3">
                    {posts.data.length === 0 ? (
                        <EmptyState icon={<Megaphone />} title="Pengumuman tidak ditemukan" description={filters.q ? `Tidak ada pengumuman yang cocok dengan "${filters.q}".` : 'Belum ada pengumuman pada kategori ini.'} />
                    ) : (
                        <ul className="divide-y divide-line">
                            {posts.data.map((post) => (
                                <li key={post.id}>
                                    <AnnouncementRow post={post} showExcerpt />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <Pagination meta={posts.meta} className="mt-8" />
            </section>
        </SiteLayout>
    );
}
