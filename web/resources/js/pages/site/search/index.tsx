import { Link, router } from '@inertiajs/react';
import { ArrowRight, FileText, Megaphone, Newspaper, Search } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';

import { PageHero } from '@/components/site/page-hero';
import { AnnouncementRow, NewsCard } from '@/components/site/post-items';
import type { PostCard } from '@/components/site/types';
import { buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import SiteLayout from '@/layouts/site-layout';
import { formatNumber } from '@/lib/format';

interface Group<T> {
    total: number;
    url: string | null;
    items: T[];
}

interface PageResult {
    id: number;
    title: string;
    url: string;
    excerpt: string;
}

interface Props {
    q: string;
    minLength: number;
    results: { news: Group<PostCard>; announcements: Group<PostCard>; pages: Group<PageResult> } | null;
}

export default function SearchIndex({ q, minLength, results }: Props) {
    const [term, setTerm] = useState(q);
    const total = results ? results.news.total + results.announcements.total + results.pages.total : 0;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get('/pencarian', term.trim() ? { q: term.trim() } : {});
    };

    return (
        <SiteLayout title={q ? `Pencarian "${q}"` : 'Pencarian'} description="Cari berita, pengumuman, dan halaman informasi Pengadilan Negeri Gunung Sugih.">
            <PageHero title={q ? `Hasil pencarian "${q}"` : 'Cari informasi'} breadcrumbs={[{ label: 'Pencarian' }]}>
                <form role="search" onSubmit={submit} className="mt-6 flex max-w-2xl gap-2">
                    <label htmlFor="kata-kunci" className="sr-only">
                        Kata kunci
                    </label>
                    <div className="relative min-w-0 flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-subtle" aria-hidden />
                        <input
                            id="kata-kunci"
                            type="search"
                            value={term}
                            onChange={(event) => setTerm(event.target.value)}
                            placeholder="Contoh: jadwal sidang, prodeo, e-court"
                            className="h-12 w-full rounded-full bg-surface pr-4 pl-11 text-[16px] text-fg ring-1 ring-line-strong ring-inset placeholder:text-subtle focus:ring-2 focus:ring-primary focus:outline-none sm:text-sm"
                        />
                    </div>
                    <button type="submit" className={buttonClasses({ variant: 'primary', size: 'lg' })}>
                        Cari
                    </button>
                </form>
                {results && (
                    <p className="mt-3 text-[13px] text-muted">
                        Ditemukan <span className="font-semibold text-fg">{formatNumber(total)}</span> hasil.
                    </p>
                )}
            </PageHero>

            <section className="container-page flex flex-col gap-14 py-12 sm:py-16">
                {!results && (
                    <div className="card">
                        <EmptyState icon={<Search />} title="Masukkan kata kunci" description={`Ketik minimal ${minLength} karakter untuk mencari berita, pengumuman, dan halaman.`} />
                    </div>
                )}

                {results && total === 0 && (
                    <div className="card">
                        <EmptyState icon={<Search />} title="Tidak ada hasil" description={`Tidak ditemukan konten untuk "${q}". Coba kata kunci yang lebih umum.`} />
                    </div>
                )}

                {results && results.pages.items.length > 0 && (
                    <ResultGroup icon={<FileText />} title="Halaman informasi" total={results.pages.total}>
                        <ul className="grid gap-3 md:grid-cols-2">
                            {results.pages.items.map((page) => (
                                <li key={page.id}>
                                    <Link href={page.url} className="group card flex h-full flex-col gap-1.5 p-4 transition-colors hover:ring-primary/30 sm:p-5">
                                        <span className="font-display text-[15px] font-semibold text-fg group-hover:text-primary">{page.title}</span>
                                        {page.excerpt && <span className="line-clamp-2 text-[13px] text-muted">{page.excerpt}</span>}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </ResultGroup>
                )}

                {results && results.news.items.length > 0 && (
                    <ResultGroup icon={<Newspaper />} title="Berita & artikel" total={results.news.total} moreUrl={results.news.url}>
                        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                            {results.news.items.map((post) => (
                                <NewsCard key={post.id} post={post} />
                            ))}
                        </div>
                    </ResultGroup>
                )}

                {results && results.announcements.items.length > 0 && (
                    <ResultGroup icon={<Megaphone />} title="Pengumuman" total={results.announcements.total} moreUrl={results.announcements.url}>
                        <ul className="card divide-y divide-line p-2 sm:p-3">
                            {results.announcements.items.map((post) => (
                                <li key={post.id}>
                                    <AnnouncementRow post={post} />
                                </li>
                            ))}
                        </ul>
                    </ResultGroup>
                )}
            </section>
        </SiteLayout>
    );
}

function ResultGroup({ icon, title, total, moreUrl, children }: { icon: ReactNode; title: string; total: number; moreUrl?: string | null; children: ReactNode }) {
    return (
        <section aria-label={title}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg sm:text-xl">
                    <span className="flex size-9 items-center justify-center rounded-full bg-primary-soft text-primary [&_svg]:size-4">{icon}</span>
                    {title}
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-muted">{formatNumber(total)}</span>
                </h2>
                {moreUrl && total > 0 && (
                    <Link href={moreUrl} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                        Lihat semua <ArrowRight className="size-4" aria-hidden />
                    </Link>
                )}
            </div>
            {children}
        </section>
    );
}
