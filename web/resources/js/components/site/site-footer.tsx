import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, LockKeyhole, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';

import { NoTranslate } from './no-translate';
import { SocialLinks } from './social-links';
import type { SitePageProps } from './types';

const INFO_LINKS = [
    { label: 'Berita', href: '/berita' },
    { label: 'Pengumuman', href: '/pengumuman' },
    { label: 'Jadwal Sidang', href: '/jadwal-sidang' },
    { label: 'Profil Hakim & Pegawai', href: '/pegawai' },
    { label: 'Galeri Foto', href: '/galeri' },
    { label: 'Video', href: '/video' },
    { label: 'Zona Integritas', href: '/reformasi-birokrasi/zona-integritas' },
    { label: 'Tanya Jawab (FAQ)', href: '/faq' },
    { label: 'Hubungi Kami', href: '/hubungi-kami' },
];

/**
 * Footer website: merah brand #9a2109 polos (site.css `.footer-law`) dengan pola titik halus yang memudar
 * dari pojok kanan bawah. Teks putih.
 */
export function SiteFooter() {
    const { app, site } = usePage<SitePageProps>().props;
    const year = new Date().getFullYear();
    const quickLinks = site.quickLinks.filter((link) => link.url.startsWith('http')).slice(0, 7);

    return (
        <footer className="footer-law relative isolate overflow-hidden text-white [&_:focus-visible]:outline-white">
            <div aria-hidden className="footer-law-dots pointer-events-none absolute inset-0 -z-10" />
            <div className="container-page grid gap-12 py-14 sm:grid-cols-2 sm:py-20 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-10">
                <div className="sm:col-span-2 lg:col-span-1">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <img src={app.logoSmall} alt="Logo Pengadilan Negeri Gunung Sugih" className="h-14 w-auto" />
                        <span>
                            <span className="block text-[11px] font-medium tracking-wide text-white/75">{app.institution}</span>
                            <span className="notranslate block font-display text-base leading-tight font-semibold" translate="no">
                                {site.name}
                            </span>
                        </span>
                    </Link>
                    <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-white/80">
                        Website resmi Pengadilan Negeri Gunung Sugih sebagai kanal informasi publik, layanan hukum, berita, dan pengumuman resmi di wilayah {site.region}.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                        <SocialLinks social={site.social} variant="dark" compact />
                        <a
                            href={site.loginUrl}
                            aria-label="Login panel admin"
                            title="Login admin"
                            className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white hover:text-primary"
                        >
                            <LockKeyhole className="size-4" aria-hidden />
                        </a>
                    </div>
                </div>

                <nav aria-labelledby="footer-layanan">
                    <h2 id="footer-layanan" className="font-display text-sm font-semibold text-white">
                        Layanan Elektronik
                    </h2>
                    <ul className="mt-5 flex flex-col gap-3 text-[13px]">
                        {quickLinks.map((link) => (
                            <li key={link.url}>
                                <a href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-white/80 transition-colors hover:text-white hover:underline">
                                    <NoTranslate>{link.label}</NoTranslate>
                                    <ArrowUpRight className="size-3.5 opacity-60" aria-hidden />
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <nav aria-labelledby="footer-informasi">
                    <h2 id="footer-informasi" className="font-display text-sm font-semibold text-white">
                        Informasi
                    </h2>
                    <ul className="mt-5 flex flex-col gap-3 text-[13px]">
                        {INFO_LINKS.map((link) => (
                            <li key={link.href}>
                                <Link href={link.href} className="text-white/80 transition-colors hover:text-white hover:underline">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div>
                    <h2 className="font-display text-sm font-semibold text-white">Hubungi Kami</h2>
                    <ul className="mt-5 flex flex-col gap-3.5 text-[13px] text-white/80">
                        <li className="flex gap-2.5">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-white/60" aria-hidden />
                            <a href={site.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
                                {site.contact.address}
                            </a>
                        </li>
                        {site.contact.email && (
                            <li className="flex gap-2.5">
                                <Mail className="mt-0.5 size-4 shrink-0 text-white/60" aria-hidden />
                                <a href={`mailto:${site.contact.email}`} className="break-all hover:text-white hover:underline">
                                    {site.contact.email}
                                </a>
                            </li>
                        )}
                        {site.services
                            .filter((service) => service.phone)
                            .map((service) => (
                                <li key={service.id} className="flex gap-2.5">
                                    <Phone className="mt-0.5 size-4 shrink-0 text-white/60" aria-hidden />
                                    <span>
                                        {service.name}:{' '}
                                        <a href={`tel:${service.phone}`} className="font-medium text-white hover:underline">
                                            {service.phone}
                                        </a>
                                    </span>
                                </li>
                            ))}
                        {site.contact.whatsappUrl && (
                            <li className="flex gap-2.5">
                                <MessageCircle className="mt-0.5 size-4 shrink-0 text-white/60" aria-hidden />
                                <a href={site.contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
                                    WhatsApp PTSP
                                </a>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
            <div className="border-t border-white/10 bg-black/25 backdrop-blur-sm">
                <div className="container-page flex flex-col gap-1 py-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        &copy; {year} <NoTranslate>Pengadilan Negeri Gunung Sugih</NoTranslate>. Semua hak dilindungi.
                    </p>
                    <p>{app.institution}</p>
                </div>
            </div>
        </footer>
    );
}
