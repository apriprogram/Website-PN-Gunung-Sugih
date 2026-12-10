import DOMPurify from 'dompurify';
import { useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@/lib/cn';

const ALLOWED_IFRAME_HOSTS = ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com', 'drive.google.com', 'docs.google.com', 'www.google.com', 'maps.google.com'];

/** Konten berisi kode kustom (stylesheet, CDN, skrip) → ditampilkan di bingkai terisolasi. */
const CUSTOM_CODE = /<(style|link|script)\b/i;

let hookInstalled = false;

function installHook() {
    if (hookInstalled) return;
    hookInstalled = true;
    // Hanya iframe dari layanan tepercaya (YouTube, Google Drive/Docs/Maps) yang boleh tampil.
    DOMPurify.addHook('uponSanitizeElement', (node, data) => {
        if (data.tagName !== 'iframe') return;
        const element = node as Element;
        try {
            const host = new URL(element.getAttribute('src') ?? '', window.location.href).hostname;
            if (!ALLOWED_IFRAME_HOSTS.includes(host)) element.parentNode?.removeChild(element);
        } catch {
            element.parentNode?.removeChild(element);
        }
    });
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
        // Lebar/tinggi tetap dari editor lama membuat tabel berantakan; biarkan CSS yang mengatur.
        if (['TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'COL', 'COLGROUP'].includes(node.tagName)) {
            node.removeAttribute('width');
            node.removeAttribute('height');
            const el = node as HTMLElement;
            if (el.style) {
                el.style.removeProperty('width');
                el.style.removeProperty('height');
                el.style.removeProperty('min-width');
                if (!el.getAttribute('style')?.trim()) el.removeAttribute('style');
            }
            // Kolom nomor urut (sel pertama berisi "No" atau angka) dibuat sesempit mungkin.
            if ((node.tagName === 'TD' || node.tagName === 'TH') && !node.previousElementSibling && /^\s*(no\.?|nomor|\d+\.?)\s*$/i.test(node.textContent ?? '')) {
                node.classList.add('cell-no');
            }
        }
        if (node.tagName === 'A' && node.getAttribute('href')?.startsWith('http')) {
            node.setAttribute('target', '_blank');
            node.setAttribute('rel', 'noopener noreferrer');
        }
    });
}

/** Menampilkan HTML dari database. HTML biasa disanitasi (anti-XSS); kode kustom tampil di bingkai sandbox. */
export function HtmlContent({ html, className }: { html: string | null | undefined; className?: string }) {
    const source = html ?? '';
    const custom = useMemo(() => CUSTOM_CODE.test(source), [source]);

    const clean = useMemo(() => {
        if (custom) return '';
        installHook();
        return DOMPurify.sanitize(source, {
            ADD_TAGS: ['iframe'],
            ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'target'],
        })
            // Bungkus tabel agar bisa digeser horizontal di HP tanpa merusak perataan kolom.
            .replace(/<table\b/gi, '<div class="table-scroll"><table')
            .replace(/<\/table>/gi, '</table></div>');
    }, [source, custom]);

    if (custom) return <CustomHtmlFrame html={source} className={className} />;

    return <div className={cn('prose-content', className)} dangerouslySetInnerHTML={{ __html: clean }} />;
}

/**
 * Bingkai untuk HTML kustom (CSS inline, <style>, <link>/<script> CDN).
 * sandbox tanpa allow-same-origin: skrip/CSS konten berjalan penuh di dalam bingkai, tetapi tidak bisa
 * membaca cookie/sesi atau mengubah tampilan situs. Tinggi bingkai mengikuti isi lewat postMessage.
 */
function CustomHtmlFrame({ html, className }: { html: string; className?: string }) {
    const ref = useRef<HTMLIFrameElement>(null);
    const [height, setHeight] = useState(400);
    const token = useMemo(() => Math.random().toString(36).slice(2), []);

    const srcDoc = useMemo(() => {
        // Gaya dasar situs (font, .prose-content) ikut dimuat agar teks biasa tampil sama dengan konten lain.
        const siteCss = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
            .map((l) => `<link rel="stylesheet" href="${l.href.replace(/"/g, '&quot;')}">`)
            .join('');
        const resize = `<script>(function(){function s(){parent.postMessage({pngsFrame:${JSON.stringify(token)},h:Math.ceil(document.documentElement.scrollHeight)},'*')}addEventListener('load',s);new ResizeObserver(s).observe(document.documentElement);setInterval(s,1500);s()})()<\/script>`;
        return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_blank">${siteCss}<style>html,body{margin:0;background:transparent}body{overflow:hidden}</style></head><body class="prose-content">${html}${resize}</body></html>`;
    }, [html, token]);

    useEffect(() => {
        const onMessage = (e: MessageEvent) => {
            if (e.source !== ref.current?.contentWindow) return;
            const data = e.data as { pngsFrame?: string; h?: number };
            if (data?.pngsFrame === token && typeof data.h === 'number' && data.h > 0) setHeight(Math.min(data.h, 50000));
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, [token]);

    return (
        <iframe
            ref={ref}
            title="Konten halaman"
            srcDoc={srcDoc}
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms"
            loading="lazy"
            className={cn('block w-full border-0', className)}
            style={{ height }}
        />
    );
}
