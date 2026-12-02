import { usePage } from '@inertiajs/react';
import { ExternalLink, FolderSearch } from 'lucide-react';

import { CourtSchedule } from '@/components/site/court-schedule';
import { NoTranslate } from '@/components/site/no-translate';
import { PageHero } from '@/components/site/page-hero';
import type { Schedule, SitePageProps } from '@/components/site/types';
import { buttonClasses } from '@/components/ui/button';
import SiteLayout from '@/layouts/site-layout';

export default function ScheduleIndex({ schedule }: { schedule: Schedule }) {
    const { site } = usePage<SitePageProps>().props;

    return (
        <SiteLayout title="Jadwal Sidang" description="Jadwal persidangan Pengadilan Negeri Gunung Sugih dari Sistem Informasi Penelusuran Perkara (SIPP).">
            <PageHero
                title="Jadwal Sidang"
                description="Agenda persidangan harian dari Sistem Informasi Penelusuran Perkara (SIPP). Pilih tanggal untuk melihat jadwal lainnya."
                breadcrumbs={[{ label: 'Jadwal Sidang' }]}
            >
                <div className="mt-6 flex flex-wrap gap-2">
                    <a href={site.sipp.caseList} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
                        <FolderSearch className="size-4" aria-hidden /> Penelusuran perkara
                    </a>
                    <a
                        href={site.sipp.hearingSchedule}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                    >
                        Jadwal di <NoTranslate>SIPP</NoTranslate> <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                </div>
            </PageHero>

            <section className="container-page py-12 sm:py-16">
                <CourtSchedule initial={schedule} syncUrl scrollable={false} />
            </section>
        </SiteLayout>
    );
}
