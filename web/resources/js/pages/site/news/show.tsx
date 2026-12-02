import { ArrowLeft, CalendarDays, Eye } from 'lucide-react';

import { PhotoGrid, RelatedList, ShareButtons } from '@/components/site/article-parts';
import { CoverImage } from '@/components/site/cover-image';
import { PageHero } from '@/components/site/page-hero';
import type { PostCard, PostDetail } from '@/components/site/types';
import { Button } from '@/components/ui/button';
import { HtmlContent } from '@/components/ui/html-content';
import SiteLayout from '@/layouts/site-layout';
import { formatLongDate, formatNumber } from '@/lib/format';

interface Props {
    post: PostDetail;
    related: PostCard[];
}

export default function NewsShow({ post, related }: Props) {
    const listUrl = post.category === 1 ? '/berita?kategori=1' : '/berita';

    return (
        <SiteLayout title={post.title} description={post.description}>
            <PageHero title={post.title} breadcrumbs={[{ label: 'Berita', url: '/berita' }, { label: post.title }]}>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-4" aria-hidden />
                        <time dateTime={post.date ?? undefined}>{formatLongDate(post.date)}</time>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Eye className="size-4" aria-hidden />
                        {formatNumber(post.hits)} kali dibaca
                    </span>
                </div>
            </PageHero>

            <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_320px] xl:gap-14 2xl:grid-cols-[minmax(0,1fr)_360px]">
                <article className="card min-w-0 overflow-hidden">
                    {post.image && (
                        <div className="bg-surface-muted">
                            <CoverImage src={post.image} alt={post.title} loading="eager" className="max-h-[560px] w-full object-contain" />
                        </div>
                    )}
                    {/* Lebar baca dibatasi agar nyaman; kartu & section tetap selebar layar. */}
                    <div className="mx-auto max-w-4xl p-5 sm:p-8">
                        <HtmlContent html={post.content} />

                        {post.gallery.length > 0 && (
                            <section className="mt-8" aria-label="Galeri foto">
                                <h2 className="mb-3 font-display text-lg font-semibold text-fg">Galeri foto</h2>
                                <PhotoGrid photos={post.gallery} title={post.title} className="lg:grid-cols-3" />
                            </section>
                        )}

                        <ShareButtons title={post.title} className="mt-8 border-t border-line pt-6" />
                    </div>
                </article>

                <aside className="flex flex-col gap-4" aria-label="Berita lainnya">
                    <RelatedList title="Berita terkait" posts={related} withImage />
                    <Button href={listUrl} variant="secondary" icon={<ArrowLeft className="size-4" />} className="self-start">
                        Semua berita
                    </Button>
                </aside>
            </div>
        </SiteLayout>
    );
}
