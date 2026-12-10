import { HeroNetwork } from './hero-network';
import { usePage } from '@inertiajs/react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, SyntheticEvent, TouchEvent } from 'react';

import { cn } from '@/lib/cn';

import { NoTranslate } from './no-translate';
import { SmartLink } from './smart-link';
import type { HeroSlide, SiteLink, SitePageProps } from './types';
import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

const AUTOPLAY_MS = 7000;
const SWIPE_THRESHOLD = 48;
/* Foto gedung (sama dengan latar halaman login): cadangan bila gambar slide kosong/gagal dimuat. */
const FALLBACK_IMAGE = '/assets/images/gedung-pn-gunung-sugih.webp';
const CARD_IMAGE = '/assets/images/gedung-pn-gunung-sugih.webp';

/** Panah slide khusus HP: di tepi kiri/kanan kartu foto. */
const MOBILE_ARROW =
    'absolute z-20 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-ink/55 text-white ring-[1.5px] ring-white/35 backdrop-blur-[2px] ring-inset transition-[top,background-color,color] duration-500 active:bg-white active:text-primary sm:hidden';

/* Panah slide di sisi kiri/kanan hero: bulat, garis putih tipis, isi putih saat hover. */
const ARROW =
    'absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full text-white/80 ring-[1.5px] ring-white/30 backdrop-blur-[2px] transition-colors ring-inset hover:bg-white hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex [&>svg]:transition-transform [&>svg]:duration-200 motion-reduce:[&>svg]:transition-none';


function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
    const image = event.currentTarget;
    if (image.dataset.fallback) return;
    image.dataset.fallback = '1';
    image.src = FALLBACK_IMAGE;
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
    const { site, app } = usePage<SitePageProps>().props;
    const [current, setCurrent] = useState(0);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [pageHidden, setPageHidden] = useState(false);
    const reducedMotion = usePrefersReducedMotion();
    const touchStart = useRef<number | null>(null);
    const total = slides.length;
    const paused = hovered || focused || pageHidden;
    const autoplay = !reducedMotion && total > 1;

    const goTo = useCallback((index: number) => setCurrent(((index % total) + total) % total), [total]);

    // Panah HP: satu pasang tombol tetap (tidak ikut animasi slide), diposisikan di tengah tinggi kartu foto aktif.
    const gridRef = useRef<HTMLDivElement>(null);
    const [arrowTop, setArrowTop] = useState<number | null>(null);
    useEffect(() => {
        const measure = () => {
            const grid = gridRef.current;
            const card = grid?.querySelector<HTMLElement>('[data-active="true"] [data-hero-card]');
            if (!grid || !card) return;
            let top = 0;
            let el: HTMLElement | null = card;
            while (el && el !== grid) {
                top += el.offsetTop;
                el = el.offsetParent as HTMLElement | null;
            }
            setArrowTop(top + card.offsetHeight / 2);
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, [current]);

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
            className="hero-section relative isolate flex flex-col overflow-clip bg-primary text-white min-h-[calc(100svh-3.5rem)] md:min-h-[calc(100svh-6.25rem)] xl:min-h-[calc(100svh-10.75rem)]"
            style={{ '--autoplay': `${AUTOPLAY_MS}ms` } as CSSProperties}
        >
            <div
                aria-hidden
                className="hero-backdrop absolute inset-0 -z-20 bg-cover bg-center"
                style={background ? { backgroundImage: `url(${JSON.stringify(background)})` } : undefined}
            />
            {/* Foto latar pilihan admin diberi lapisan gelap agar teks putih tetap terbaca. */}
            {background && <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink/85 via-ink/55 to-ink/35" />}
            <HeroNetwork />
            <h1 className="sr-only" translate="no">
                {site.name}
            </h1>

            <div className="mx-auto flex w-full max-w-[1520px] flex-1 flex-col px-5 pt-12 pb-6 sm:px-20 sm:pt-14 lg:px-24 xl:pt-16 xl:pb-7 min-[1720px]:!px-8">
                {/*
                  Autoplay dijeda hanya saat kursor di atas kartu foto / kontrol (bukan seluruh hero: hero setinggi layar
                  sehingga kursor hampir selalu di atasnya dan progres tidak pernah berjalan) atau saat fokus keyboard di dalamnya.
                */}
                {/* HP/tablet: logo PN besar di atas kartu foto. */}
                <img src={app.logoSmall} alt="Logo Pengadilan Negeri Gunung Sugih" width={129} height={160} className="mx-auto mt-auto mb-6 h-36 w-auto drop-shadow-[0_8px_20px_rgb(0_0_0/.45)] sm:h-44 lg:hidden" />
                <div
                    className="grid content-end max-lg:flex-none lg:flex-1 lg:content-center lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-x-14 xl:gap-x-20"
                    onFocus={(event) => event.target.matches(':focus-visible') && setFocused(true)}
                    onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
                    }}
                >

                    {/* Panah bulat bergaris di sisi kiri & kanan hero (≥ 640px; di HP cukup geser/swipe). */}
                    {total > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={() => goTo(current - 1)}
                                aria-label="Slide sebelumnya"
                                className={cn(ARROW, 'left-3 lg:left-5 2xl:left-8 motion-safe:hover:[&>svg]:-translate-x-0.5')}
                            >
                                <ChevronLeft className="size-5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => goTo(current + 1)}
                                aria-label="Slide berikutnya"
                                className={cn(ARROW, 'right-3 lg:right-5 2xl:right-8 motion-safe:hover:[&>svg]:translate-x-0.5')}
                            >
                                <ChevronRight className="size-5" />
                            </button>
                        </>
                    )}

                    <div
                        ref={gridRef}
                        className="relative grid lg:col-span-2"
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
                                        'col-start-1 row-start-1 grid content-end items-center gap-6 sm:gap-7 transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:content-center lg:gap-14 xl:gap-20',
                                        active ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-3 opacity-0',
                                    )}
                                >
                                    <div className="max-w-[48rem]">
                                        <h2
                                            className={cn(
                                                'hero-title hero-title-anim relative line-clamp-3 text-balance [text-shadow:0_1px_2px_rgb(18_1_0/.35)]',
                                                // Judul kapital (mis. "SELAMAT DATANG") tidak dirapatkan.
                                                allCaps ? 'tracking-[0.01em]' : 'tracking-[-0.02em]',
                                            )}
                                            aria-label={slide.title}
                                        >
                                            {/* Tiap kata muncul bergantian dari balik mask (lihat .hero-word di site.css). */}
                                            {slide.title
                                                .split(/\s+/)
                                                .filter(Boolean)
                                                .map((word, w) => (
                                                    <Fragment key={w}>
                                                        <span className="hero-word" aria-hidden>
                                                            <span className="hero-word-inner" style={{ '--w': w } as CSSProperties}>
                                                                {word}
                                                            </span>
                                                        </span>{' '}
                                                    </Fragment>
                                                ))}
                                        </h2>
                                        <p
                                            className="hero-rise mt-3 line-clamp-3 max-w-[52ch] text-[12.5px] leading-relaxed text-pretty text-white/85 [text-shadow:0_1px_2px_rgb(18_1_0/.3)] sm:mt-5 sm:line-clamp-4 sm:text-[15px] lg:text-[16px] lg:leading-[1.6]"
                                            style={{ '--i': 1 } as CSSProperties}
                                        >
                                            {slide.description}
                                        </p>
                                        {/* Tombol: pill putih (tautan utama) + lingkaran berpanah ↗ yang mewakili tautan kedua ("Pelajari Selengkapnya"). */}
                                        <div className="hero-static mt-6 flex items-center gap-1.5 sm:mt-8">
                                            <SmartLink
                                                href={slide.primaryUrl}
                                                className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-white px-4 pt-px text-[13px] whitespace-nowrap sm:h-11 sm:px-5 sm:text-[14px] leading-none font-semibold text-ink transition-colors hover:bg-gold hover:text-gold-foreground"
                                            >
                                                {slide.primaryLabel}
                                            </SmartLink>
                                            <SmartLink
                                                href={slide.secondaryUrl}
                                                title={slide.secondaryLabel}
                                                className="group inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-white/35 bg-transparent px-4 pt-px text-[13px] whitespace-nowrap sm:h-11 sm:gap-2 sm:px-5 sm:text-[14px] leading-none font-semibold text-white transition-colors hover:border-gold hover:text-gold"
                                            >
                                                Selengkapnya
                                                <ArrowUpRight className="size-4 sm:size-[18px] transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none" aria-hidden />
                                            </SmartLink>
                                        </div>
                                    </div>

                                    {/* Kartu foto: pelat offset tipis (≥ 640px) memberi kedalaman tanpa bayangan; bingkai & highlight di pseudo after. */}
                                    <div
                                        onMouseEnter={() => active && setHovered(true)}
                                        onMouseLeave={() => setHovered(false)}
                                        className="hero-settle relative mx-auto w-full max-w-[640px] max-lg:order-first lg:mx-0 lg:justify-self-end 2xl:max-w-[720px] group/photo"
                                        style={{ '--i': 1 } as CSSProperties}
                                    >
                                        {/* Gambar ikut menjadi tautan ke link tombol panah (duplikat untuk mouse; keyboard memakai tombol panah). */}
                                        <SmartLink
                                            href={slide.secondaryUrl}
                                            data-hero-card
                                            tabIndex={-1}
                                            aria-hidden
                                            className="relative block aspect-video cursor-pointer overflow-hidden rounded-[20px] sm:rounded-[24px] drop-shadow-[0_24px_22px_rgb(0_0_0/.55)] max-sm:aspect-[16/10]"
                                        >
                                            <img
                                                src={slide.image || CARD_IMAGE}
                                                alt={slide.alt}
                                                width={1920}
                                                height={1080}
                                                loading={index === 0 ? 'eager' : 'lazy'}
                                                fetchPriority={index === 0 ? 'high' : 'auto'}
                                                decoding="async"
                                                onError={handleImageError}
                                                className="size-full object-cover transition-transform duration-700 ease-out group-hover/photo:scale-[1.04] motion-reduce:transition-none"
                                            />
                                        </SmartLink>
                                        {/* Garis emas berputar mengelilingi kartu foto (animasi .hero-orbit di site.css). */}
                                        <svg aria-hidden className="hero-orbit-frame pointer-events-none absolute inset-0 size-full overflow-visible">
                                            <rect className="hero-orbit" pathLength={1000} />
                                            <rect className="hero-orbit hero-orbit-2" pathLength={1000} />
                                        </svg>
                                    </div>
                                </div>
                            );
                        })}
                        {total > 1 && arrowTop !== null && (
                            <>
                                <button type="button" onClick={() => goTo(current - 1)} aria-label="Slide sebelumnya" className={cn(MOBILE_ARROW, '-left-3')} style={{ top: arrowTop }}>
                                    <ChevronLeft className="size-3.5" />
                                </button>
                                <button type="button" onClick={() => goTo(current + 1)} aria-label="Slide berikutnya" className={cn(MOBILE_ARROW, '-right-3')} style={{ top: arrowTop }}>
                                    <ChevronRight className="size-3.5" />
                                </button>
                            </>
                        )}
                    </div>
                </div>


                {/*
                  Kartu layanan seperti website lama: deretan kartu terang (ikon di atas nama aplikasi) yang saling berdempetan
                  membentuk lengkung 3D (kemiringan per kartu di site.css .service-arc), naik & membesar saat hover.
                  Di HP deret datar dengan snap per kartu dan tepi memudar sebagai isyarat bisa digeser.
                */}
                <nav aria-label="Aplikasi layanan Mahkamah Agung" className="-mx-5 mt-4 sm:mt-6 sm:-mx-20 lg:-mx-24 min-[1720px]:!-mx-8">
                    <ul className="service-arc flex justify-center-safe overflow-x-auto overscroll-x-contain px-4 pt-4 pb-6 sm:pt-6 sm:pb-8 sm:px-6 lg:px-10 2xl:px-14">
                        {/* Di HP daftar digandakan agar bisa berjalan otomatis tanpa putus (.service-arc di site.css). */}
                        {[...quickLinks.map((link) => ({ link, clone: false })), ...quickLinks.map((link) => ({ link, clone: true }))].map(({ link, clone }, index) => (
                            <li
                                key={`${clone ? 'c' : 'o'}-${link.label}-${index}`}
                                aria-hidden={clone || undefined}
                                className={cn('relative -mr-2.5 shrink-0 sm:last:mr-0', clone && 'service-clone sm:hidden')}
                            >
                                <SmartLink
                                    href={link.url}
                                    tabIndex={clone ? -1 : undefined}
                                    className="service-card group flex h-[72px] w-[100px] flex-col items-start justify-center gap-1.5 rounded-[12px] bg-surface-muted px-2.5 sm:h-24 sm:w-[132px] sm:gap-2 sm:rounded-[14px] sm:px-3.5 text-fg ring-1 ring-black/5 ring-inset hover:bg-surface xl:h-[100px] xl:w-[126px] xl:px-3 2xl:h-28 2xl:w-[146px] 2xl:px-3.5 min-[120rem]:h-[132px] min-[120rem]:w-[180px] min-[120rem]:gap-2.5 min-[120rem]:px-5"
                                >
                                    <i aria-hidden className={cn(link.icon ?? 'fa-solid fa-circle-check', 'text-base leading-none text-primary sm:text-xl 2xl:text-[22px] min-[120rem]:text-[26px]')} />
                                    <NoTranslate className="min-w-0 font-display text-[12px] leading-tight sm:text-[14px] font-semibold transition-colors group-hover:text-primary min-[120rem]:text-[17px]">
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
