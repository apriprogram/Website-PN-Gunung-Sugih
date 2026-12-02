import { usePage } from '@inertiajs/react';
import { MapPin } from 'lucide-react';

import { ContactPanels } from '@/components/site/contact-panels';
import { PageHero } from '@/components/site/page-hero';
import { SocialLinks } from '@/components/site/social-links';
import type { SitePageProps } from '@/components/site/types';
import { buttonClasses } from '@/components/ui/button';
import SiteLayout from '@/layouts/site-layout';

export default function Contact() {
    const { site } = usePage<SitePageProps>().props;

    return (
        <SiteLayout title="Hubungi Kami" description={`Alamat, nomor layanan, email, dan jam pelayanan ${site.name}.`}>
            <PageHero title="Hubungi Kami" description="Alamat kantor, layanan kontak, jam pelayanan, dan kanal media sosial resmi." breadcrumbs={[{ label: 'Hubungi Kami' }]} />

            <section className="container-page flex flex-col gap-10 py-12 sm:py-16">
                <ContactPanels site={site} />

                <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <div className="flex flex-col justify-between gap-6 rounded-card bg-surface-muted p-6 text-fg sm:p-8">
                        <div>
                            <h2 className="notranslate mt-2 font-display text-xl font-semibold sm:text-2xl" translate="no">
                                {site.name}
                            </h2>
                            <p className="mt-3 flex max-w-xl gap-2 text-sm leading-relaxed text-muted">
                                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                                {site.contact.address}
                            </p>
                        </div>
                        <a href={site.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className={`${buttonClasses({ variant: 'primary' })} self-start`}>
                            Petunjuk arah di Google Maps
                        </a>
                    </div>

                    <div className="card flex flex-col gap-4 p-6">
                        <h2 className="font-display text-lg font-semibold text-fg">Media sosial resmi</h2>
                        <p className="text-sm text-muted">Ikuti kabar terbaru Pengadilan Negeri Gunung Sugih.</p>
                        <SocialLinks social={site.social} variant="light" />
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
