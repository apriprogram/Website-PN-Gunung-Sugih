import { usePage } from '@inertiajs/react';
import { CircleHelp } from 'lucide-react';
import { useMemo, useState } from 'react';

import { FaqAccordion } from '@/components/site/faq-accordion';
import { ListToolbar } from '@/components/site/list-toolbar';
import { PageHero } from '@/components/site/page-hero';
import type { CategoryOption, FaqItem, SitePageProps } from '@/components/site/types';
import { buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import SiteLayout from '@/layouts/site-layout';
import { stripHtml } from '@/lib/format';

interface Props {
    faqs: FaqItem[];
    categories: CategoryOption[];
    filters: { q: string; kategori: string };
}

export default function FaqIndex({ faqs, categories, filters }: Props) {
    const { site } = usePage<SitePageProps>().props;
    const [category, setCategory] = useState(filters.kategori);
    const [term, setTerm] = useState(filters.q);

    const filtered = useMemo(() => {
        const query = term.trim().toLowerCase();
        return faqs.filter(
            (faq) =>
                (category === '' || faq.category === category) &&
                (query === '' || faq.question.toLowerCase().includes(query) || stripHtml(faq.answer, 5000).toLowerCase().includes(query)),
        );
    }, [faqs, category, term]);

    // Sinkronkan filter ke URL tanpa memuat ulang halaman, agar tautan dapat dibagikan.
    const syncUrl = (next: { kategori: string; q: string }) => {
        const params = new URLSearchParams();
        if (next.kategori) params.set('kategori', next.kategori);
        if (next.q.trim()) params.set('q', next.q.trim());
        const query = params.toString();
        window.history.replaceState(window.history.state, '', query ? `/faq?${query}` : '/faq');
    };

    return (
        <SiteLayout title="Tanya Jawab (FAQ)" description="Pertanyaan yang sering diajukan seputar layanan Pengadilan Negeri Gunung Sugih.">
            <PageHero title="Pertanyaan yang Sering Diajukan" description="Temukan jawaban seputar layanan umum, perkara pidana, perdata, dan persidangan." breadcrumbs={[{ label: 'FAQ' }]} />

            <section className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_300px]">
                <div className="min-w-0">
                    <ListToolbar
                        tabs={[{ value: '', label: 'Semua', count: faqs.length }, ...categories.filter((item) => item.count > 0).map((item) => ({ value: String(item.value), label: item.label, count: item.count }))]}
                        tabLabel="Kategori pertanyaan"
                        activeTab={category}
                        onTabChange={(value) => {
                            setCategory(value);
                            syncUrl({ kategori: value, q: term });
                        }}
                        search={term}
                        onSearchChange={(value) => {
                            setTerm(value);
                            syncUrl({ kategori: category, q: value });
                        }}
                        placeholder="Cari pertanyaan…"
                    />
                    {filtered.length === 0 ? (
                        <div className="card">
                            <EmptyState icon={<CircleHelp />} title="Pertanyaan tidak ditemukan" description="Coba kata kunci lain atau hubungi petugas PTSP kami." />
                        </div>
                    ) : (
                        <FaqAccordion faqs={filtered} showCategory={category === ''} />
                    )}
                </div>

                <aside className="flex flex-col gap-4">
                    <div className="rounded-card bg-primary-soft p-6">
                        <h2 className="font-display text-lg font-semibold text-fg">Belum menemukan jawaban?</h2>
                        <p className="mt-2 text-sm text-muted">Petugas PTSP siap membantu melalui WhatsApp atau datang langsung ke kantor pada jam layanan.</p>
                        {site.contact.whatsappUrl && (
                            <a href={site.contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className={`${buttonClasses({ variant: 'primary', size: 'sm' })} mt-5`}>
                                Tanya lewat WhatsApp
                            </a>
                        )}
                    </div>
                </aside>
            </section>
        </SiteLayout>
    );
}
