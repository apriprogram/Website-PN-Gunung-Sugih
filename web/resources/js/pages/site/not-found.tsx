import { ArrowLeft, Search } from 'lucide-react';

import { PageHero } from '@/components/site/page-hero';
import { Button } from '@/components/ui/button';
import SiteLayout from '@/layouts/site-layout';

interface Props {
    title: string;
    message: string;
}

/** 404 ramah untuk konten yang tidak ada atau belum terbit. */
export default function NotFound({ title, message }: Props) {
    return (
        <SiteLayout title={title}>
            <PageHero title={title} description={message} breadcrumbs={[{ label: 'Tidak ditemukan' }]} />
            <section className="container-page py-12 sm:py-16">
                <div className="card mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
                    <p className="font-display text-5xl font-semibold text-primary">404</p>
                    <p className="text-sm text-muted">Coba kembali ke beranda atau gunakan pencarian untuk menemukan informasi yang Anda butuhkan.</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <Button href="/" variant="dark" icon={<ArrowLeft className="size-4" />}>
                            Ke beranda
                        </Button>
                        <Button href="/pencarian" variant="secondary" icon={<Search className="size-4" />}>
                            Cari informasi
                        </Button>
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
