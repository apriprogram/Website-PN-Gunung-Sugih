import { usePage } from '@inertiajs/react';
import { Clock, Eye, FolderOpen } from 'lucide-react';

import { AttachmentCard, ShareButtons } from '@/components/site/article-parts';
import { PageHero } from '@/components/site/page-hero';
import { SectionNav } from '@/components/site/section-nav';
import { WorkHoursWidget } from '@/components/site/sidebar-widgets';
import type { Breadcrumb, PageDetail, SectionNav as SectionNavData, SitePageProps } from '@/components/site/types';
import { HtmlContent } from '@/components/ui/html-content';
import SiteLayout from '@/layouts/site-layout';
import { formatDate, formatNumber } from '@/lib/format';

interface Props {
    page: PageDetail;
    breadcrumbs: { label: string; url: string | null }[];
    section: SectionNavData | null;
}

export default function PageShow({ page, breadcrumbs, section }: Props) {
    const { site } = usePage<SitePageProps>().props;
    // Item terakhir jejak menu biasanya halaman ini sendiri; judul halaman dipakai sebagai penutup breadcrumb.
    const trail: Breadcrumb[] = breadcrumbs.length > 0 ? [...breadcrumbs.slice(0, -1), { label: page.title }] : [{ label: page.title }];

    return (
        <SiteLayout title={page.title} description={page.description}>
            <PageHero title={page.title} breadcrumbs={trail}>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
                    {page.updatedAt && (
                        <span className="inline-flex items-center gap-1.5">
                            <Clock className="size-4" aria-hidden />
                            Diperbarui {formatDate(page.updatedAt)}
                        </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                        <Eye className="size-4" aria-hidden />
                        {formatNumber(page.hits)} kali dilihat
                    </span>
                </div>
            </PageHero>

            <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_300px] xl:gap-14 2xl:grid-cols-[minmax(0,1fr)_360px]">
                <article className="card min-w-0 p-5 sm:p-8 [&>*]:mx-auto [&>*]:max-w-4xl">
                    {page.content ? <HtmlContent html={page.content} /> : <p className="text-sm text-muted">Konten halaman ini sedang disiapkan.</p>}

                    {page.files.length > 0 && (
                        <section className="mt-8" aria-labelledby="judul-dokumen">
                            <h2 id="judul-dokumen" className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-fg">
                                <FolderOpen className="size-4 text-primary" aria-hidden /> Dokumen terkait
                            </h2>
                            <ul className="flex flex-col gap-2">
                                {page.files.map((file) => (
                                    <li key={file.id}>
                                        <AttachmentCard name={file.name} url={file.url} extension={file.extension} date={file.date} />
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    <ShareButtons title={page.title} className="mt-8 border-t border-line pt-6" />
                </article>

                <aside className="flex flex-col gap-4" aria-label="Navigasi bagian">
                    <SectionNav section={section} />
                    <WorkHoursWidget hours={site.workHours} />
                </aside>
            </div>
        </SiteLayout>
    );
}
