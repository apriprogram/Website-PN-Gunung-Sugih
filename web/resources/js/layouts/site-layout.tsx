// Poppins (500–700) dimuat global di app.css. Font Awesome dipakai ikon aplikasi MA (config pngs.quick_links) & ikon media sosial.
import '@fortawesome/fontawesome-free/css/all.min.css';
import '../../css/site.css';

import { Head, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { AccessibilityWidget } from '@/components/site/accessibility-widget';
import { TRANSLATE_ELEMENT_ID } from '@/components/site/google-translate';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';

interface Props {
    /** Judul tab browser (tanpa nama situs; ditambahkan otomatis). Kosong = judul default situs. */
    title?: string;
    /** Meta description halaman (SEO). */
    description?: string;
    /** Hero lebar penuh di awal konten (beranda). */
    hero?: ReactNode;
    children: ReactNode;
}

interface SeoData {
    title: string;
    description: string;
    url: string;
    image: string;
    type: string;
    publishedTime: string | null;
    modifiedTime: string | null;
}

const DEFAULT_DESCRIPTION =
    'Website resmi Pengadilan Negeri Gunung Sugih Kelas IB: informasi perkara, layanan publik, berita, pengumuman, dan layanan elektronik Mahkamah Agung.';

/**
 * Layout website publik.
 * Navbar tetap (transparan → solid saat digulir), hero opsional, konten, dan footer; desain senada panel admin.
 */
export default function SiteLayout({ title, description, hero, children }: Props) {
    // Prop `seo` dari server (App\Support\Seo): sama dengan meta yang sudah dirender app.blade.php, diperbarui saat navigasi.
    const { seo } = usePage<{ seo?: SeoData }>().props;
    const fullTitle = title ? `${title} | PN Gunung Sugih` : (seo?.title ?? 'Pengadilan Negeri Gunung Sugih Kelas IB');
    const metaDescription = description || seo?.description || DEFAULT_DESCRIPTION;

    return (
        <div className="site-shell flex min-h-svh flex-col bg-canvas font-sans text-fg">
            <Head title={title ?? ''}>
                <meta head-key="description" name="description" content={metaDescription} />
                <meta head-key="og:title" property="og:title" content={fullTitle} />
                <meta head-key="og:description" property="og:description" content={metaDescription} />
                <meta head-key="twitter:title" name="twitter:title" content={fullTitle} />
                <meta head-key="twitter:description" name="twitter:description" content={metaDescription} />
                {seo && <link head-key="canonical" rel="canonical" href={seo.url} />}
                {seo && <meta head-key="og:url" property="og:url" content={seo.url} />}
                {seo && <meta head-key="og:type" property="og:type" content={seo.type} />}
                {seo && <meta head-key="og:image" property="og:image" content={seo.image} />}
                {seo && <meta head-key="twitter:image" name="twitter:image" content={seo.image} />}
                <meta head-key="twitter:card" name="twitter:card" content="summary_large_image" />
                <meta head-key="og:site_name" property="og:site_name" content="Pengadilan Negeri Gunung Sugih Kelas IB" />
                <meta head-key="og:locale" property="og:locale" content="id_ID" />
                {seo?.publishedTime && <meta head-key="article:published_time" property="article:published_time" content={seo.publishedTime} />}
                {seo?.modifiedTime && <meta head-key="article:modified_time" property="article:modified_time" content={seo.modifiedTime} />}
            </Head>

            <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[1400] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white">
                Lewati ke konten
            </a>

            <SiteHeader />

            <main id="konten" tabIndex={-1} className="flex-1 outline-none">
                {hero}
                {children}
            </main>

            <SiteFooter />
            <AccessibilityWidget />
            <div id={TRANSLATE_ELEMENT_ID} hidden />
        </div>
    );
}
