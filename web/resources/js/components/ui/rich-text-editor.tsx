import { lazy, Suspense, useMemo } from 'react';

import { cn } from '@/lib/cn';

const JoditEditor = lazy(() => import('jodit-react'));

interface UploadResponse {
    success?: boolean;
    message?: string;
    errors?: Record<string, string[]>;
}

/** Token CSRF dari cookie XSRF-TOKEN Laravel (uploader Jodit memakai XHR biasa, bukan axios/Inertia). */
function xsrfToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

interface Props {
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
    error?: string;
    minHeight?: number;
    /** Editor memanjang mengisi sisa tinggi layar (form konten utama). */
    fillViewport?: boolean;
}

/**
 * Editor teks kaya (Jodit). Dimuat lazy agar tidak membebani halaman lain.
 * Mempertahankan HTML lama (tabel, iframe, gambar) apa adanya. Ada mode "Source" untuk edit HTML.
 */
export function RichTextEditor({ value, onChange, placeholder = 'Tulis konten…', error, minHeight = 360, fillViewport = false }: Props) {
    const height = fillViewport && typeof window !== 'undefined' ? Math.max(minHeight, window.innerHeight - 300) : minHeight;
    const config = useMemo(
        () => ({
            readonly: false,
            placeholder,
            language: 'id',
            minHeight: height,
            height: 'auto',
            // Area ketik berupa iframe: <style>/<link> CDN di konten bisa dipratinjau tanpa merusak tampilan admin.
            // CSS aplikasi ikut dimuat agar .prose-content (gaya website) berlaku identik.
            iframe: true,
            iframeCSSLinks: Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).map((l) => l.href),
            iframeStyle: 'html,body{background:#fff !important}body{margin:0;padding:20px 24px;font-family:var(--font-sans),system-ui,sans-serif}body>:first-child{margin-top:0}',
            editorClassName: 'prose-content',
            // Pertahankan kode kustom (style, link CDN, script, atribut style inline) apa adanya.
            cleanHTML: { denyTags: false as const, removeEmptyElements: false, fillEmptyParagraph: false },
            // Toolbar rapi: satu baris, ikon sedang, menempel di atas saat halaman digulir.
            toolbarAdaptive: false,
            toolbarButtonSize: 'small' as const,
            toolbarSticky: true,
            toolbarStickyOffset: 64,
            // Mode kode: HTML dirapikan otomatis, baris panjang dibungkus, tema terang.
            beautifyHTML: true,
            // fontSize 12 = CSS Jodit (.jodit-source * { font-size: 12px }); bila beda, posisi kursor/hapus di mode kode meleset.
            sourceEditorNativeOptions: { theme: 'ace/theme/chrome', wrap: true, showPrintMargin: false, showGutter: true, fontSize: 12, highlightActiveLine: true },
            askBeforePasteHTML: false,
            askBeforePasteFromWord: false,
            defaultActionOnPaste: 'insert_clear_html' as const,
            showCharsCounter: false,
            showWordsCounter: false,
            showXPathInStatusbar: false,
            buttons: 'undo,redo,|,paragraph,fontsize,lineHeight,|,bold,italic,underline,strikethrough,brush,|,ul,ol,outdent,indent,align,|,link,image,video,table,hr,|,superscript,subscript,eraser,|,source,fullsize',
            // Tombol gambar: tab "Unggah" mengirim file ke server media (folder terkini) lalu menyisipkannya ke isi.
            uploader: {
                url: route('admin.editor.images'),
                insertImageAsBase64URI: false,
                imagesExtensions: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
                format: 'json',
                withCredentials: true,
                headers: { 'X-XSRF-TOKEN': xsrfToken(), Accept: 'application/json' },
                isSuccess: (response: UploadResponse) => response.success === true,
                getMessage: (response: UploadResponse) => response.message ?? Object.values(response.errors ?? {})[0]?.[0] ?? 'Foto gagal diunggah.',
            },
            // Klik gambar: tarik sudut untuk ubah ukuran; klik ganda / ikon pensil: atur ukuran, rata kiri/tengah/kanan, margin.
            allowResizeX: true,
            allowResizeY: true,
            image: {
                openOnDblClick: true,
                editSize: true,
                editAlign: true,
                editMargins: true,
                editStyle: true,
                editClass: false,
                editId: false,
                editLink: true,
                editAlt: true,
                editTitle: true,
                useImageEditor: false,
            },
            imageDefaultWidth: 600,
        }),
        [placeholder, height],
    );

    return (
        <div
            className={cn(
                // Garis tepi nyata (bukan ring inset yang tertutup latar toolbar Jodit); fokus = merah brand seperti input lain.
                'overflow-hidden rounded-control border border-line-strong transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary [&_.jodit-container]:!border-0 [&_.jodit-container]:!bg-white [&_.jodit-workplace]:!bg-white [&_.jodit-wysiwyg_iframe]:!bg-white [&_.jodit-toolbar__box]:!bg-white [&_.jodit-toolbar__box]:!border-b [&_.jodit-toolbar__box]:!border-line',
                error && 'border-danger ring-1 ring-danger',
            )}
        >
            <Suspense fallback={<div className="flex items-center justify-center bg-surface-muted text-sm text-muted" style={{ minHeight: height }}>Memuat editor…</div>}>
                <JoditEditor value={value} config={config} onBlur={(html: string) => onChange(html)} />
            </Suspense>
            <p className="border-t border-line bg-surface-muted/60 px-3 py-2 text-xs text-muted">
                Tombol <strong className="font-semibold text-fg">&lt;/&gt;</strong> membuka mode kode: tempel HTML kustom dengan CSS inline, <code>&lt;style&gt;</code>, <code>&lt;link&gt;</code>/<code>&lt;script&gt;</code> CDN. Konten seperti ini tampil di website dalam bingkai terpisah agar tidak mengganggu tampilan situs.
            </p>
            {error && (
                <p className="border-t border-line px-3 py-2 text-xs font-medium text-danger" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
