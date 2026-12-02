import { usePage } from '@inertiajs/react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, SyntheticEvent, TouchEvent } from 'react';

import { cn } from '@/lib/cn';

import { NoTranslate } from './no-translate';
import { SmartLink } from './smart-link';
import type { HeroSlide, SiteLink, SitePageProps } from './types';
import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

const AUTOPLAY_MS = 7000;
const SWIPE_THRESHOLD = 48;
/* Foto gedung (sama dengan latar halaman login): cadangan bila gambar slide kosong/gagal dimuat. */
const FALLBACK_IMAGE = '/assets/images/gedung-pn-gunung-sugih.jpg';
const CARD_IMAGE = '/assets/images/gedung-pn-gunung-sugih.jpg';

/* Tombol hero ditulis eksplisit (bukan buttonClasses): di HP 44px/14px, bukan 40px/13px bawaan ukuran `lg`. */
const HERO_BUTTON =
    "relative inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold whitespace-nowrap transition-[background-color,color,scale] duration-200 select-none after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] motion-safe:active:scale-[.98] sm:w-auto max-sm:h-11 max-sm:px-5 max-sm:text-[14px]";

/* Tombol kontrol slider minimalis: bulat kecil transparan, hover putih + ikon merah brand. */
const CONTROL =
    'flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white [&>svg]:transition-transform [&>svg]:duration-200 motion-reduce:[&>svg]:transition-none';

function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
    const image = event.currentTarget;
    if (image.dataset.fallback) return;
    image.dataset.fallback = '1';
    image.src = FALLBACK_IMAGE;
}

function pad(value: number): string {
    return String(value).padStart(2, '0');
}

interface Props {
    slides: HeroSlide[];
    quickLinks: SiteLink[];
    /** Foto latar dari Galeri (posisi "Background hero beranda"); kosong = pola merah bawaan. */
    background?: string | null;
}

/**
 * Hero beranda bergaya "editorial civic", setinggi satu layar: latar merah brand tampil penuh (tanpa overlay gelap),
 * tajuk display besar, kartu foto 16:9 berbingkai tipis dengan pelat offset, baris kontrol (jeda · panah · indikator ·
 * penghitung), garis tipis pemisah, lalu deretan kartu layanan aplikasi Mahkamah Agung berlengkung 3D.
 * Autoplay 7 detik; berhenti saat kursor/fokus di slider, saat tab tidak terlihat, saat pengguna menekan Jeda,
 * dan bila pengguna memilih "kurangi gerakan". Reveal teks per slide diatur CSS (.hero-rise / .hero-settle).
 */
export function HeroSlider({ slides, quickLinks, background }: Props) {
    const { site } = usePage<SitePageProps>().props;
    const [current, setCurrent] = useState(0);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [pageHidden, setPageHidden] = useState(false);
    const [userPaused, setUserPaused] = useState(false);
    const reducedMotion = usePrefersReducedMotion();
    const touchStart = useRef<number | null>(null);
    const total = slides.length;
    const paused = hovered || focused || pageHidden || userPaused;
    const autoplay = !reducedMotion && total > 1;

    const goTo = useCallback((index: number) => setCurrent(((index % total) + total) % total), [total]);

    useEffect(() => {
        const handleVisibility = () => setPageHidden(document.hidden);
        document.addEventListener('visibilitychange', handleVisibility);
        return () => document.removeEventListener('visibilitychange', handleVisibility);
    }, []);

    // Timer dibuat ulang setiap slide berganti atau jeda berakhir.
    useEffect(() => {
        if (!autoplay || paused) return;
        const timer = window.setTimeout(() => setCurrent((index) => (index + 1) % total), AUTOPLAY_MS);
        return () => window.clearTimeout(timer);
    }, [current, paused, autoplay, total]);

    const handleTouchEnd = (event: TouchEvent) => {
        if (touchStart.current === null) return;
        const delta = event.changedTouches[0].clientX - touchStart.current;
        touchStart.current = null;
        if (Math.abs(delta) >= SWIPE_THRESHOLD) goTo(current + (delta < 0 ? 1 : -1));
    };

    return (
        <section
            aria-roledescription="carousel"
            aria-label="Sorotan Pengadilan Negeri Gunung Sugih"
            className="hero-section relative isolate flex min-h-svh flex-col overflow-hidden bg-primary text-white"
            style={{ '--autoplay': `${AUTOPLAY_MS}ms` } as CSSProperties}
        >
            <div
                aria-hidden
                className="hero-backdrop absolute inset-0 -z-20 bg-cover bg-center"
                style={background ? { backgroundImage: `url(${JSON.stringify(background)})` } : undefined}
            />
            {/* Foto latar pilihan admin diberi lapisan gelap agar teks putih tetap terbaca. */}
            {background && <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink/85 via-ink/55 to-ink/35" />}
            <h1 className="sr-only" translate="no">
                {site.name}
            </h1>

            <div className="flex flex-1 flex-col px-4 pt-20 pb-5 sm:px-6 sm:pt-24 lg:px-10 xl:pt-28 xl:pb-7 2xl:px-14">
                {/*
                  Autoplay dijeda hanya saat kursor di atas kartu foto / kontrol (bukan seluruh hero: hero setinggi layar
                  sehingga kursor hampir selalu di atasnya dan progres tidak pernah berjalan) atau saat fokus keyboard di dalamnya.
                */}
                <div
                    className="grid flex-1 content-center lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-x-14 xl:gap-x-20"
                    onFocus={(event) => event.target.matches(':focus-visible') && setFocused(true)}
                    onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
                    }}
                >
                    {/*
                      Kontrol minimalis tepat di bawah kartu foto (kolom kanan di desktop, lebar sama dengan kartu):
                      penghitung · bilah progres bersegmen · jeda · panah. Pertama di DOM agar tombol Jeda = tab stop pertama.
                    */}
                    {total > 1 && (
                        <div
                            className="order-last mx-auto mt-6 flex w-full max-w-[640px] items-center gap-4 lg:col-start-2 lg:mx-0 lg:mt-7 lg:justify-self-end 2xl:max-w-[720px]"
                            onMouseEnter={() => setHovered(true)}
                            onMouseLeave={() => setHovered(false)}
                        >
                            <span aria-hidden className="shrink-0 font-display text-sm leading-none font-semibold tabular-nums">
                                {pad(current + 1)}
                                <span className="font-medium text-white/55"> / {pad(total)}</span>
                            </span>
                            <div className="flex min-w-0 flex-1 items-center gap-1" role="group" aria-label="Pilih slide">
                                {slides.map((slide, index) => {
                                    const active = index === current;
                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => goTo(index)}
                                            aria-label={`Slide ${index + 1}: ${slide.title}`}
                                            aria-current={active ? 'true' : undefined}
                                            className="group flex h-8 min-w-0 flex-1 items-center"
                                        >
                                            <span
                                                className={cn(
                                                    'relative block h-[3px] w-full overflow-hidden rounded-full transition-colors duration-300 motion-reduce:transition-none',
                                                    index < current ? 'bg-white/70' : 'bg-white/20 group-hover:bg-white/45',
                                                )}
                                            >
                                                {active && (
                                                    <span
                                                        key={current}
                                                        className={cn('absolute inset-0 origin-left rounded-full bg-gold', autoplay && 'hero-progress', paused && 'hero-progress--paused')}
                                                    />
                                                )}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                                {autoplay && (
                                    <button
                                        type="button"
                                        onClick={() => setUserPaused((value) => !value)}
                                        aria-label={userPaused ? 'Putar slide otomatis' : 'Jeda slide otomatis'}
                                        className={CONTROL}
                                    >
                                        {userPaused ? <Play className="size-3.5 translate-x-px" /> : <Pause className="size-3.5" />}
                                    </button>
                                )}
                                <button type="button" onClick={() => goTo(current - 1)} aria-label="Slide sebelumnya" className={cn(CONTROL, 'motion-safe:hover:[&>svg]:-translate-x-0.5')}>
                                    <ChevronLeft className="size-4" />
                                </button>
                                <button type="button" onClick={() => goTo(current + 1)} aria-label="Slide berikutnya" className={cn(CONTROL, 'motion-safe:hover:[&>svg]:translate-x-0.5')}>
                                    <ChevronRight className="size-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    <div
                        className="grid lg:col-span-2"
                        onTouchStart={(event) => {
                            touchStart.current = event.touches[0].clientX;
                        }}
                        onTouchEnd={handleTouchEnd}
                        aria-live={autoplay && !paused ? 'off' : 'polite'}
                        aria-atomic={false}
                    >
                        {slides.map((slide, index) => {
                            const active = index === current;
                            const allCaps = slide.title === slide.title.toUpperCase();
                            return (
                                <div
                                    key={index}
                                    role="group"
                                    aria-roledescription="slide"
                                    aria-label={`${index + 1} dari ${total}`}
                                    aria-hidden={!active}
                                    inert={!active}
                                    data-active={active ? 'true' : 'false'}
                                    className={cn(
                                        'col-start-1 row-start-1 grid content-start items-center gap-7 transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:content-center lg:gap-14 xl:gap-20',
                                        active ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-3 opacity-0',
                                    )}
                                >
                                    <div className="max-w-[48rem]">
                                        <h2
                                            className={cn(
                                                'hero-title hero-rise line-clamp-3 font-display leading-[1.06] font-semibold text-balance [text-shadow:0_1px_2px_rgb(18_1_0/.35)]',
                                                // Judul kapital (mis. "SELAMAT DATANG") tidak dirapatkan.
                                                allCaps ? 'tracking-[0.01em]' : 'tracking-[-0.02em]',
                                            )}
                                            style={{ '--i': 0 } as CSSProperties}
                                        >
                                            {slide.title}
                                        </h2>
                                        <p
                                            className="hero-rise mt-4 line-clamp-3 max-w-[52ch] text-[15px] leading-relaxed text-pretty text-white/90 [text-shadow:0_1px_2px_rgb(18_1_0/.3)] sm:mt-5 sm:line-clamp-4 sm:text-base lg:text-[17px] lg:leading-[1.6]"
                                            style={{ '--i': 1 } as CSSProperties}
                                        >
                                            {slide.description}
                                        </p>
                                        <div className="hero-rise mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={{ '--i': 2 } as CSSProperties}>
                                            <SmartLink href={slide.primaryUrl} className={cn(HERO_BUTTON, 'group bg-gold text-gold-foreground hover:bg-gold-strong')}>
                                                {slide.primaryLabel}
                                                <ArrowRight
                                                    aria-hidden
                                                    className="size-4 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none"
                                                />
                                            </SmartLink>
                                            <SmartLink href={slide.secondaryUrl} className={cn(HERO_BUTTON, 'text-white ring-1 ring-white/65 ring-inset hover:bg-white hover:text-primary')}>
                                                {slide.secondaryLabel}
                                            </SmartLink>
                                        </div>
                                    </div>

                                    {/* Kartu foto: pelat offset tipis (≥ 640px) memberi kedalaman tanpa bayangan; bingkai & highlight di pseudo after. */}
                                    <div
                                        onMouseEnter={() => active && setHovered(true)}
                                        onMouseLeave={() => setHovered(false)}
                                        className="hero-settle relative mx-auto w-full max-w-[640px] lg:mx-0 lg:justify-self-end 2xl:max-w-[720px] sm:before:absolute sm:before:inset-0 sm:before:translate-x-3 sm:before:translate-y-3 sm:before:rounded-panel sm:before:bg-white/8 sm:before:ring-1 sm:before:ring-white/15"
                                        style={{ '--i': 1 } as CSSProperties}
                                    >
                                        <div className="relative aspect-video overflow-hidden rounded-panel bg-ink-soft after:pointer-events-none after:absolute after:inset-0 after:rounded-panel after:shadow-[inset_0_1px_0_rgb(255_255_255/.35)] after:ring-1 after:ring-white/20 after:ring-inset max-sm:aspect-[16/10]">
                                            <img
                                                src={slide.image || CARD_IMAGE}
                                                alt={slide.alt}
                                                width={1920}
                                                height={1080}
                                                loading={index === 0 ? 'eager' : 'lazy'}
                                                fetchPriority={index === 0 ? 'high' : 'auto'}
                                                decoding="async"
                                                onError={handleImageError}
                                                className="size-full object-cover"
                                            />
                                        </div>
                                        {/* Garis emas berputar mengelilingi kartu foto (animasi .hero-orbit di site.css). */}
                                        <svg aria-hidden className="pointer-events-none absolute -inset-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] overflow-visible" viewBox="0 0 486 276" preserveAspectRatio="none">
                                            <rect className="hero-orbit" x="1.5" y="1.5" width="483" height="273" rx="20" pathLength={1000} />
                                        </svg>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Garis tipis editorial pemisah tajuk & deretan layanan. */}
                <div aria-hidden className="mt-5 h-px w-full bg-linear-to-r from-white/0 via-white/25 to-white/0 xl:mt-7" />

                {/*
                  Kartu layanan seperti website lama: deretan kartu terang (ikon di atas nama aplikasi) yang saling berdempetan
                  membentuk lengkung 3D (kemiringan per kartu di site.css .service-arc), naik & membesar saat hover.
                  Di HP deret datar dengan snap per kartu dan tepi memudar sebagai isyarat bisa digeser.
                */}
                <nav aria-label="Aplikasi layanan Mahkamah Agung" className="-mx-4 mt-1 sm:-mx-6 lg:-mx-10 2xl:-mx-14">
                    <ul className="service-arc flex justify-center-safe overflow-x-auto overscroll-x-contain px-4 pt-6 pb-8 sm:px-6 lg:px-10 2xl:px-14 max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-4 max-sm:gap-2.5 max-sm:[mask-image:linear-gradient(to_right,transparent,#000_4%,#000_96%,transparent)]">
                        {quickLinks.map((link) => (
                            <li key={link.label} className="relative -mr-2.5 shrink-0 last:mr-0 max-sm:mr-0 max-sm:snap-start">
                                <SmartLink
                                    href={link.url}
                                    className="service-card group flex h-24 w-[132px] flex-col items-start justify-center gap-2 rounded-[14px] bg-surface-muted px-3.5 text-fg ring-1 ring-black/5 ring-inset hover:bg-surface xl:h-[100px] xl:w-[126px] xl:px-3 2xl:h-28 2xl:w-[146px] 2xl:px-3.5 min-[120rem]:h-[132px] min-[120rem]:w-[180px] min-[120rem]:gap-2.5 min-[120rem]:px-5"
                                >
                                    <i aria-hidden className={cn(link.icon ?? 'fa-solid fa-circle-check', 'text-xl leading-none text-primary 2xl:text-[22px] min-[120rem]:text-[26px]')} />
                                    <NoTranslate className="min-w-0 font-display text-[14px] leading-tight font-semibold transition-colors group-hover:text-primary min-[120rem]:text-[17px]">
                                        {link.label}
                                    </NoTranslate>
                                </SmartLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </section>
    );
}
