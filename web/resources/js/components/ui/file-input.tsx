import { FileText, ImageIcon, RefreshCw, UploadCloud, X } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import type { DragEvent } from 'react';

import { cn } from '@/lib/cn';

interface Props {
    /** File baru yang dipilih (nilai form). */
    value: File | null;
    onChange: (file: File | null) => void;
    /** URL file yang sudah tersimpan (saat edit). */
    currentUrl?: string | null;
    currentName?: string | null;
    accept?: string;
    /** Tampilkan pratinjau gambar. */
    image?: boolean;
    hint?: string;
    error?: string;
    label?: string;
}

/** Cocokkan file dengan atribut `accept` (mis. "image/*,.pdf"). Tanpa `accept` semua file diterima. */
function accepts(file: File, accept?: string): boolean {
    if (!accept) return true;
    const name = file.name.toLowerCase();
    return accept
        .split(',')
        .map((rule) => rule.trim().toLowerCase())
        .filter(Boolean)
        .some((rule) => (rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule));
}

/**
 * Area unggah file/gambar: klik untuk memilih atau seret & lepas file ke area ini, dengan pratinjau.
 * Kirim form dengan `forceFormData` (PUT → POST + _method).
 */
export function FileInput({ value, onChange, currentUrl, currentName, accept, image, hint, error, label }: Props) {
    const id = useId();
    const [failed, setFailed] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [rejected, setRejected] = useState(false);
    const preview = useMemo(() => (value && image ? URL.createObjectURL(value) : null), [value, image]);

    useEffect(
        () => () => {
            if (preview) URL.revokeObjectURL(preview);
        },
        [preview],
    );

    const pick = (file: File | null) => {
        if (file && !accepts(file, accept)) {
            setRejected(true);
            return;
        }
        setRejected(false);
        setFailed(false);
        onChange(file);
    };

    const onDragOver = (event: DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
        if (!dragging) setDragging(true);
    };
    const onDragLeave = (event: DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
    };
    const onDrop = (event: DragEvent) => {
        event.preventDefault();
        setDragging(false);
        pick(event.dataTransfer.files?.[0] ?? null);
    };

    const shownImage = preview ?? (image && currentUrl && !failed ? currentUrl : null);
    const fileName = value ? value.name : currentName || (currentUrl ? 'File tersimpan' : null);
    const message = error ?? (rejected ? 'Jenis file tidak didukung.' : null);
    const zone = cn(
        'group relative flex cursor-pointer rounded-2xl border-2 border-dashed transition-colors',
        dragging ? 'border-primary bg-primary-soft' : 'border-line-strong bg-surface-muted/40 hover:border-primary/50 hover:bg-primary-soft/40',
        message && !dragging && 'border-danger',
    );

    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label htmlFor={id} className="text-[13px] font-medium text-fg">
                    {label}
                </label>
            )}

            <label htmlFor={id} onDragOver={onDragOver} onDragEnter={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop} className={cn(zone, image ? 'flex-col' : 'items-center gap-3 p-3')}>
                {image ? (
                    shownImage ? (
                        <span className="relative block aspect-video w-full overflow-hidden rounded-[14px] bg-surface-muted">
                            <img src={shownImage} alt="Pratinjau" className="size-full object-cover" onError={() => setFailed(true)} />
                            <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-ink/55 text-[13px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                                <RefreshCw className="size-4" aria-hidden /> Ganti gambar
                            </span>
                            {dragging && <span className="absolute inset-0 flex items-center justify-center bg-primary/70 text-[13px] font-semibold text-white">Lepaskan untuk mengganti</span>}
                        </span>
                    ) : (
                        <span className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
                            <span className={cn('flex size-12 items-center justify-center rounded-full bg-surface text-primary ring-1 ring-line transition-transform', dragging && 'scale-110')}>
                                {dragging ? <UploadCloud className="size-6" aria-hidden /> : <ImageIcon className="size-6" aria-hidden />}
                            </span>
                            <span className="text-[13px] font-semibold text-fg">{dragging ? 'Lepaskan gambar di sini' : 'Seret & lepas gambar, atau klik untuk memilih'}</span>
                            {hint && <span className="text-xs text-muted">{hint}</span>}
                        </span>
                    )
                ) : (
                    <>
                        <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface text-primary ring-1 ring-line', dragging && 'scale-110')}>
                            {dragging ? <UploadCloud className="size-5" aria-hidden /> : <FileText className="size-5" aria-hidden />}
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-semibold text-fg">{dragging ? 'Lepaskan file di sini' : (fileName ?? 'Seret & lepas file, atau klik untuk memilih')}</span>
                            <span className="block text-xs text-muted">{value ? `${(value.size / 1024 / 1024).toFixed(2)} MB` : hint}</span>
                        </span>
                        <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-surface px-3.5 text-[13px] font-semibold text-fg ring-1 ring-line-strong ring-inset group-hover:text-primary max-sm:h-8 max-sm:text-xs">
                            <UploadCloud className="size-4" aria-hidden /> {fileName ? 'Ganti' : 'Pilih'}
                        </span>
                    </>
                )}
            </label>

            {/* Info file terpilih (gambar) + aksi batal / buka file tersimpan. */}
            {(image && shownImage) || value || (currentUrl && !image) ? (
                <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted">
                    <span className="min-w-0 truncate">
                        {image && fileName && <span className="font-medium text-fg">{fileName}</span>}
                        {value && ` · ${(value.size / 1024 / 1024).toFixed(2)} MB`}
                        {currentUrl && !value && !image && (
                            <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                                Buka file tersimpan
                            </a>
                        )}
                    </span>
                    {value && (
                        <button type="button" onClick={() => pick(null)} className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 font-medium text-muted hover:bg-surface-muted hover:text-fg">
                            <X className="size-3.5" aria-hidden /> Batalkan
                        </button>
                    )}
                </div>
            ) : null}

            <input
                id={id}
                type="file"
                accept={accept}
                className="sr-only"
                onChange={(event) => {
                    pick(event.target.files?.[0] ?? null);
                    event.target.value = '';
                }}
            />

            {message && (
                <p className="text-xs font-medium text-danger" role="alert">
                    {message}
                </p>
            )}
        </div>
    );
}
