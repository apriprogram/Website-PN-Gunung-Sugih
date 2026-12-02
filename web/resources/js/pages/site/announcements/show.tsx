import { ArrowLeft, CalendarDays, Eye, Paperclip } from 'lucide-react';

import { AttachmentCard, RelatedList, ShareButtons } from '@/components/site/article-parts';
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

export default function AnnouncementShow({ post, related }: Props) {
    const categoryUrl = post.category ? `/pengumuman?kategori=${post.category}` : '/pengumuman';
    const attachment = post.attachment;

    return (
        <SiteLayout title={post.title} description={post.description}>
            <PageHero
                title={post.title}
                breadcrumbs={[{ label: 'Pengumuman', url: '/pengumuman' }, { label: post.categoryLabel, url: categoryUrl }, { label: post.title }]}
            >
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
                <article className="card min-w-0 p-5 sm:p-8 [&>*]:mx-auto [&>*]:max-w-4xl">
                    {post.content ? <HtmlContent html={post.content} /> : <p className="text-sm text-muted">Pengumuman ini tidak memiliki uraian. Silakan unduh lampiran di bawah.</p>}

                    {attachment && (
                        <section className="mt-8" aria-labelledby="judul-lampiran">
                            <h2 id="judul-lampiran" className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-fg">
                                <Paperclip className="size-4 text-primary" aria-hidden /> Lampiran
                            </h2>
                            {attachment.isImage && (
                                <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="mb-3 block overflow-hidden rounded-2xl ring-1 ring-line ring-inset">
                                    <CoverImage src={attachment.url} alt={`Lampiran ${post.title}`} className="max-h-[720px] w-full bg-surface-muted object-contain" />
                                </a>
                            )}
                            {attachment.extension === 'pdf' && (
                                <iframe src={attachment.url} title={`Pratinjau ${attachment.name}`} className="mb-3 hidden h-[640px] w-full rounded-2xl ring-1 ring-line md:block" loading="lazy" />
                            )}
                            <AttachmentCard name={attachment.name} url={attachment.url} extension={attachment.extension} />
                        </section>
                    )}

                    <ShareButtons title={post.title} className="mt-8 border-t border-line pt-6" />
                </article>

                <aside className="flex flex-col gap-4" aria-label="Pengumuman lainnya">
                    <RelatedList title="Pengumuman terkait" posts={related} />
                    <Button href={categoryUrl} variant="secondary" icon={<ArrowLeft className="size-4" />} className="self-start">
                        Semua {post.categoryLabel.toLowerCase()}
                    </Button>
                </aside>
            </div>
        </SiteLayout>
    );
}
