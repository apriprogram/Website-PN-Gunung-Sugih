import {
    Accessibility,
    AlignCenter,
    ArrowUp,
    BookOpen,
    Contrast,
    Droplet,
    Heading,
    ImageOff,
    Link2,
    MousePointer2,
    MoveHorizontal,
    MoveVertical,
    Pause,
    PanelTop,
    RotateCcw,
    Ruler,
    SunMedium,
    SwatchBook,
    Type,
    Volume2,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

const STORAGE_KEY = 'pngs-a11y-v2';

type FeatureKey =
    | 'contrastDark'
    | 'contrastLight'
    | 'invert'
    | 'saturation'
    | 'hideImages'
    | 'links'
    | 'textSize'
    | 'letterSpacing'
    | 'lineHeight'
    | 'textAlign'
    | 'dyslexia'
    | 'narrator'
    | 'bigCursor'
    | 'readingGuide'
    | 'readingMask'
    | 'headings'
    | 'stopAnimation';

interface Feature {
    key: FeatureKey;
    label: string;
    icon: ReactNode;
    /** Label tiap tingkat (panjang = jumlah tingkat). Satu elemen = sakelar biasa. */
    levels: string[];
}

const GROUPS: { title: string; features: Feature[] }[] = [
    {
        title: 'Tampilan',
        features: [
            { key: 'contrastDark', label: 'Kontras gelap', icon: <Contrast />, levels: ['Aktif'] },
            { key: 'contrastLight', label: 'Kontras terang', icon: <SunMedium />, levels: ['Aktif'] },
            { key: 'invert', label: 'Balikkan warna', icon: <SwatchBook />, levels: ['Aktif'] },
            { key: 'saturation', label: 'Kejenuhan', icon: <Droplet />, levels: ['Rendah', 'Tinggi', 'Hitam putih'] },
            { key: 'hideImages', label: 'Sembunyikan gambar', icon: <ImageOff />, levels: ['Aktif'] },
            { key: 'links', label: 'Sorot tautan', icon: <Link2 />, levels: ['Aktif'] },
        ],
    },
    {
        title: 'Teks & Bacaan',
        features: [
            { key: 'textSize', label: 'Teks lebih besar', icon: <Type />, levels: ['110%', '125%', '140%', '160%'] },
            { key: 'letterSpacing', label: 'Spasi huruf', icon: <MoveHorizontal />, levels: ['Sedang', 'Lebar', 'Sangat lebar'] },
            { key: 'lineHeight', label: 'Jarak baris', icon: <MoveVertical />, levels: ['1,8', '2,0', '2,4'] },
            { key: 'textAlign', label: 'Rata teks', icon: <AlignCenter />, levels: ['Kiri', 'Tengah', 'Kanan', 'Rata kiri-kanan'] },
            { key: 'dyslexia', label: 'Ramah disleksia', icon: <BookOpen />, levels: ['Aktif'] },
            { key: 'narrator', label: 'Narator', icon: <Volume2 />, levels: ['Aktif'] },
        ],
    },
    {
        title: 'Navigasi',
        features: [
            { key: 'bigCursor', label: 'Kursor besar', icon: <MousePointer2 />, levels: ['Hitam', 'Putih'] },
            { key: 'readingGuide', label: 'Panduan baca', icon: <Ruler />, levels: ['Aktif'] },
            { key: 'readingMask', label: 'Masker baca', icon: <PanelTop />, levels: ['Aktif'] },
            { key: 'headings', label: 'Sorot judul', icon: <Heading />, levels: ['Aktif'] },
            { key: 'stopAnimation', label: 'Hentikan animasi', icon: <Pause />, levels: ['Aktif'] },
        ],
    },
];

const ALL_FEATURES = GROUPS.flatMap((g) => g.features);
/** Mode warna yang saling meniadakan. */
const COLOR_MODES: FeatureKey[] = ['contrastDark', 'contrastLight', 'invert'];
const TEXT_SIZES = ['', '110%', '125%', '140%', '160%'];

type Settings = Partial<Record<FeatureKey, number>>;

function loadSettings(): Settings {
    try {
        return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as Settings;
    } catch {
        return {};
    }
}

function applySettings(s: Settings) {
    const root = document.documentElement;
    for (const f of ALL_FEATURES) {
        const level = s[f.key] ?? 0;
        root.classList.toggle(`a11y-${f.key}`, level > 0);
        for (let i = 1; i <= f.levels.length; i++) root.classList.toggle(`a11y-${f.key}-${i}`, level === i);
    }
    root.style.fontSize = TEXT_SIZES[s.textSize ?? 0] ?? '';

    const filters: string[] = [];
    if (s.contrastLight) filters.push('contrast(1.3)');
    if (s.invert) filters.push('invert(1) hue-rotate(180deg)');
    if (s.saturation === 1) filters.push('saturate(0.5)');
    if (s.saturation === 2) filters.push('saturate(2)');
    if (s.saturation === 3) filters.push('grayscale(1)');
    root.style.setProperty('--a11y-filter', filters.join(' ') || 'none');
}

/** Teks yang dibacakan narator untuk elemen yang diklik / difokus. */
function narrationText(el: HTMLElement): string {
    const labelled = el.closest<HTMLElement>('a, button, input, select, textarea, img, [role="button"], [aria-label]');
    if (labelled) {
        const aria = labelled.getAttribute('aria-label') || labelled.getAttribute('alt') || labelled.getAttribute('title');
        if (labelled instanceof HTMLInputElement || labelled instanceof HTMLTextAreaElement) {
            const label = labelled.labels?.[0]?.innerText || aria || labelled.placeholder;
            return `Kolom isian ${label ?? ''}. ${labelled.value}`;
        }
        const text = aria || labelled.innerText;
        if (text?.trim()) {
            const kind = labelled.tagName === 'A' ? 'Tautan' : labelled.tagName === 'IMG' ? 'Gambar' : labelled.tagName === 'BUTTON' ? 'Tombol' : '';
            return `${kind} ${text}`.trim();
        }
    }
    const block = el.closest<HTMLElement>('p, li, h1, h2, h3, h4, h5, h6, td, th, dd, dt, figcaption, blockquote, label') ?? el;
    return block.innerText ?? '';
}

function speak(text: string) {
    if (!('speechSynthesis' in window)) return;
    const clean = text.replace(/\s+/g, ' ').trim().slice(0, 4000);
    if (!clean) return;
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'id-ID';
    utter.rate = 0.95;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('id'));
    if (voice) utter.voice = voice;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
}

const fabClass =
    'fixed bottom-3 z-[1260] grid size-10 place-items-center rounded-full shadow-float transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold sm:bottom-4 sm:size-12 [&_svg]:size-5 sm:[&_svg]:size-6';

/**
 * Widget aksesibilitas (tampilan, teks & bacaan, navigasi, narator) + tombol kembali ke atas.
 * Pengaturan disimpan di localStorage dan berlaku di semua halaman publik.
 */
export function AccessibilityWidget() {
    const [open, setOpen] = useState(false);
    const [touched, setTouched] = useState(false);
    const [settings, setSettings] = useState<Settings>({});
    const [showTop, setShowTop] = useState(false);
    const [pointerY, setPointerY] = useState<number | null>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

    useEffect(() => {
        const initial = loadSettings();
        setSettings(initial);
        applySettings(initial);
    }, []);

    const save = useCallback((next: Settings) => {
        setSettings(next);
        applySettings(next);
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
            /* localStorage tidak tersedia */
        }
    }, []);

    const cycle = (f: Feature) => {
        const current = settings[f.key] ?? 0;
        const level = current >= f.levels.length ? 0 : current + 1;
        const next: Settings = { ...settings, [f.key]: level };
        if (level > 0 && COLOR_MODES.includes(f.key)) {
            for (const k of COLOR_MODES) if (k !== f.key) next[k] = 0;
        }
        if (f.key === 'narrator') {
            if (level > 0) speak('Narator aktif. Klik atau fokus pada teks untuk mendengarkannya.');
            else if (canSpeak) window.speechSynthesis.cancel();
        }
        save(next);
    };

    const reset = () => {
        if (canSpeak) window.speechSynthesis.cancel();
        save({});
    };

    // Tombol kembali ke atas.
    useEffect(() => {
        const onScroll = () => setShowTop(window.scrollY > 400);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Panel: Esc & klik di luar menutup.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
                buttonRef.current?.focus();
            }
        };
        const onClick = (e: MouseEvent) => {
            const t = e.target as Node;
            if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false);
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('mousedown', onClick);
        panelRef.current?.focus({ preventScroll: true });
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('mousedown', onClick);
        };
    }, [open]);

    // Narator: bacakan elemen yang diklik atau mendapat fokus keyboard.
    const narrator = (settings.narrator ?? 0) > 0;
    useEffect(() => {
        if (!narrator || !canSpeak) return;
        const handler = (e: Event) => {
            const target = e.target as HTMLElement | null;
            if (!target || target.closest('[data-a11y-widget]')) return;
            speak(narrationText(target));
        };
        document.addEventListener('click', handler, true);
        document.addEventListener('focusin', handler, true);
        return () => {
            document.removeEventListener('click', handler, true);
            document.removeEventListener('focusin', handler, true);
            window.speechSynthesis.cancel();
        };
    }, [narrator, canSpeak]);

    // Panduan & masker baca mengikuti posisi kursor.
    const followPointer = (settings.readingGuide ?? 0) > 0 || (settings.readingMask ?? 0) > 0;
    useEffect(() => {
        if (!followPointer) {
            setPointerY(null);
            return;
        }
        const onMove = (e: PointerEvent) => setPointerY(e.clientY);
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => window.removeEventListener('pointermove', onMove);
    }, [followPointer]);

    const scrollTop = () => {
        const reduce = (settings.stopAnimation ?? 0) > 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        document.getElementById('konten')?.focus({ preventScroll: true });
    };

    const activeCount = ALL_FEATURES.filter((f) => (settings[f.key] ?? 0) > 0).length;

    return (
        <div data-a11y-widget>
            {pointerY !== null && (settings.readingGuide ?? 0) > 0 && (
                <div aria-hidden className="pointer-events-none fixed inset-x-0 z-[1255] h-1.5 -translate-y-1/2 bg-primary shadow-[0_0_0_2px_#fff]" style={{ top: pointerY }} />
            )}
            {pointerY !== null && (settings.readingMask ?? 0) > 0 && (
                <>
                    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[1254] bg-black/60" style={{ height: Math.max(0, pointerY - 60) }} />
                    <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-[1254] bg-black/60" style={{ top: pointerY + 60 }} />
                </>
            )}

            <button
                type="button"
                onClick={scrollTop}
                aria-label="Kembali ke atas"
                title="Kembali ke atas"
                tabIndex={showTop ? 0 : -1}
                aria-hidden={!showTop}
                className={cn(
                    fabClass,
                    'right-3 bg-ink text-white hover:bg-primary sm:right-4',
                    showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
                )}
            >
                <ArrowUp />
            </button>

            <button
                ref={buttonRef}
                type="button"
                onClick={() => {
                    setTouched(true);
                    setOpen((o) => !o);
                }}
                aria-label="Menu aksesibilitas"
                title="Menu aksesibilitas"
                aria-expanded={open}
                aria-controls="a11y-panel"
                className={cn(fabClass, 'left-3 bg-gold text-gold-foreground hover:bg-gold-strong sm:left-4')}
            >
                <Accessibility />
                {activeCount > 0 && (
                    <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full border-2 border-white bg-primary text-[10px] font-bold text-white" aria-hidden>
                        {activeCount}
                    </span>
                )}
            </button>

            {/* panel selalu dirender agar animasi buka-tutup berjalan */}
            <div
                    ref={panelRef}
                    id="a11y-panel"
                    role="dialog"
                    aria-label="Pengaturan aksesibilitas"
                    tabIndex={-1}
                    aria-hidden={!open}
                    inert={!open}
                    className={cn(
                        "a11y-panel fixed bottom-16 left-2 z-[1270] flex max-h-[calc(100svh-5rem)] w-[calc(100vw-1rem)] origin-bottom-left flex-col overflow-hidden rounded-2xl bg-surface text-fg shadow-float outline-none sm:bottom-20 sm:left-4 sm:max-h-[calc(100svh-6.5rem)] sm:w-[26rem] sm:rounded-3xl ",
                        open ? "a11y-genie-open visible" : cn("invisible", touched && "a11y-genie-close"),
                    )}
                >
                    <div className="flex items-center gap-3 bg-primary px-3.5 py-2.5 text-white sm:px-4 sm:py-3.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 sm:size-10 [&_svg]:size-5">
                            <Accessibility aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                            <h2 className="text-[15px] leading-tight font-bold">Aksesibilitas</h2>
                            <p className="text-xs text-white/80" aria-live="polite">
                                {activeCount > 0 ? `${activeCount} fitur aktif` : 'Semua fitur nonaktif'}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false);
                                buttonRef.current?.focus();
                            }}
                            aria-label="Tutup menu aksesibilitas"
                            className="grid size-9 shrink-0 place-items-center rounded-full border border-white/40 hover:bg-white/15 [&_svg]:size-4"
                        >
                            <X />
                        </button>
                    </div>

                    <div className="flex-1 space-y-4 overflow-y-auto bg-surface-muted/60 p-3 sm:space-y-5 sm:p-4">
                        {GROUPS.map((group) => (
                            <section key={group.title}>
                                <h3 className="mb-2 text-[11px] font-bold tracking-[0.12em] text-muted uppercase">{group.title}</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    {group.features.map((f) => {
                                        const level = settings[f.key] ?? 0;
                                        const on = level > 0;
                                        const multi = f.levels.length > 1;
                                        return (
                                            <button
                                                key={f.key}
                                                type="button"
                                                onClick={() => cycle(f)}
                                                aria-pressed={on}
                                                aria-label={`${f.label}${on ? `: ${f.levels[level - 1]}` : ': nonaktif'}`}
                                                className="a11y-card"
                                            >
                                                <span className="a11y-card-icon">{f.icon}</span>
                                                <span className="text-[11.5px] leading-tight font-semibold sm:text-[12.5px] sm:leading-snug">{f.label}</span>
                                                {on && multi && <span className="text-[10.5px] font-medium opacity-80">{f.levels[level - 1]}</span>}
                                                {multi && (
                                                    <span className="mt-auto flex gap-1" aria-hidden>
                                                        {f.levels.map((_, i) => (
                                                            <span key={i} className={cn('h-1 flex-1 rounded-full', i < level ? 'bg-current' : 'bg-current/20')} />
                                                        ))}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                        {canSpeak && narrator && (
                            <p className="rounded-xl bg-primary-soft px-3 py-2 text-xs text-primary">
                                Narator aktif: klik atau tekan Tab pada teks, tautan, atau tombol untuk mendengarkannya.
                            </p>
                        )}
                    </div>

                    <div className="border-t border-line bg-surface p-2.5 sm:p-3">
                        <button type="button" onClick={reset} className="a11y-reset">
                            <RotateCcw className="size-4" aria-hidden /> Atur ulang semua
                        </button>
                    </div>
                </div>
        </div>
    );
}
