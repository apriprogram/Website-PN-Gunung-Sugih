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
}

/**
 * Editor teks kaya (Jodit). Dimuat lazy agar tidak membebani halaman lain.
 * Mempertahankan HTML lama (tabel, iframe, gambar) apa adanya. Ada mode "Source" untuk edit HTML.
 */
export function RichTextEditor({ value, onChange, placeholder = 'Tulis konten…', error, minHeight = 360 }: Props) {
    const config = useMemo(
        () => ({
            readonly: false,
            placeholder,
            language: 'id',
            minHeight,
            toolbarAdaptive: true,
            askBeforePasteHTML: false,
            askBeforePasteFromWord: false,
            defaultActionOnPaste: 'insert_clear_html' as const,
            showCharsCounter: false,
            showWordsCounter: false,
            showXPathInStatusbar: false,
            buttons: 'bold,italic,underline,strikethrough,|,ul,ol,|,paragraph,fontsize,|,align,|,link,image,video,table,|,hr,eraser,|,undo,redo,|,source,fullsize',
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
            style: { fontFamily: 'Inter Variable, sans-serif', fontSize: '15px' },
        }),
        [placeholder, minHeight],
    );

    return (
        <div
            className={cn(
                // Garis tepi nyata (bukan ring inset yang tertutup latar toolbar Jodit); fokus = merah brand seperti input lain.
                'overflow-hidden rounded-control border border-line-strong transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary [&_.jodit-container]:!border-0 [&_.jodit-toolbar__box]:!border-b [&_.jodit-toolbar__box]:!border-line',
                error && 'border-danger ring-1 ring-danger',
            )}
        >
            <Suspense fallback={<div className="flex items-center justify-center bg-surface-muted text-sm text-muted" style={{ minHeight }}>Memuat editor…</div>}>
                <JoditEditor value={value} config={config} onBlur={(html: string) => onChange(html)} />
            </Suspense>
            {error && (
                <p className="border-t border-line px-3 py-2 text-xs font-medium text-danger" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
