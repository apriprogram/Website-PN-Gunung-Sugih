import { Head } from '@inertiajs/react';
import { ArrowLeft, House, LogIn, RotateCw } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface Props {
    status: number;
    area: 'admin' | 'site';
    brand: { name: string; logo: string };
}

const MESSAGES: Record<number, { title: string; description: string }> = {
    403: { title: 'Akses ditolak', description: 'Anda tidak memiliki izin untuk membuka halaman ini.' },
    404: { title: 'Halaman tidak ditemukan', description: 'Halaman yang Anda cari tidak tersedia, sudah dipindahkan, atau alamatnya salah.' },
    405: { title: 'Permintaan tidak didukung', description: 'Cara membuka halaman ini tidak didukung. Kembali lalu coba lagi.' },
    413: { title: 'File terlalu besar', description: 'Ukuran file yang diunggah melebihi batas server. Perkecil ukuran file lalu coba lagi.' },
    429: { title: 'Terlalu banyak permintaan', description: 'Mohon tunggu sebentar sebelum mencoba lagi.' },
    500: { title: 'Terjadi kesalahan', description: 'Maaf, terjadi gangguan pada server. Silakan coba beberapa saat lagi.' },
    503: { title: 'Sedang dalam pemeliharaan', description: 'Layanan sedang diperbarui dan akan segera kembali.' },
};

/**
 * Halaman error mandiri (tanpa layout) agar tetap tampil walau error terjadi di luar rute/middleware.
 * Halaman 404 ramah untuk konten website ada di pages/site/not-found.tsx.
 */
export default function ErrorPage({ status, area, brand }: Props) {
    const message = MESSAGES[status] ?? MESSAGES[500];
    const isAdmin = area === 'admin';

    return (
        <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-ink px-5 py-12 text-white">
            <Head title={message.title} />
            <div aria-hidden className="pointer-events-none absolute -top-40 -right-32 size-[30rem] rounded-full bg-primary/45 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-gold-strong/15 blur-3xl" />

            <div className="relative flex w-full max-w-lg flex-col items-center text-center">
                <img src={brand.logo} alt="" className="h-20 w-auto" />
                <p className="mt-4 text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">{brand.name}</p>
                <p className="mt-8 font-display text-6xl font-semibold tracking-tight text-gold sm:text-7xl">{status}</p>
                <h1 className="mt-3 font-display text-2xl font-semibold sm:text-3xl">{message.title}</h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">{message.description}</p>

                <div className="mt-8 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                    <Button variant="secondary" onClick={() => window.history.back()} icon={<ArrowLeft className="size-4" />}>
                        Kembali
                    </Button>
                    {status >= 500 ? (
                        <Button variant="gold" onClick={() => window.location.reload()} icon={<RotateCw className="size-4" />}>
                            Muat ulang
                        </Button>
                    ) : isAdmin ? (
                        <Button variant="gold" href="/admin" external={false} icon={<LogIn className="size-4" />}>
                            Ke dashboard
                        </Button>
                    ) : (
                        <Button variant="gold" href="/" icon={<House className="size-4" />}>
                            Ke beranda
                        </Button>
                    )}
                </div>
            </div>
        </main>
    );
}
