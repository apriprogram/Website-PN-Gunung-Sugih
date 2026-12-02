import { FileText, ImageIcon, Upload, X } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';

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

/** Input unggah file/gambar dengan pratinjau. Kirim form dengan `forceFormData` (PUT → POST + _method). */
export function FileInput({ value, onChange, currentUrl, currentName, accept, image, hint, error, label }: Props) {
    const id = useId();
    const [failed, setFailed] = useState(false);
    const preview = useMemo(() => (value && image ? URL.createObjectURL(value) : null), [value, image]);

    useEffect(() => () => {
        if (preview) URL.revokeObjectURL(preview);
    }, [preview]);

    const shownImage = preview ?? (image && currentUrl && !failed ? currentUrl : null);

    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label htmlFor={id} className="text-[13px] font-medium text-fg">
                    {label}
                </label>
            )}
            <div className={cn('flex items-center gap-4 rounded-2xl p-3 ring-1 ring-line-strong ring-dashed ring-inset', error && 'ring-2 ring-danger')}>
                {image ? (
                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-muted text-subtle">
                        {shownImage ? <img src={shownImage} alt="Pratinjau" className="size-full object-cover" onError={() => setFailed(true)} /> : <ImageIcon className="size-6" />}
                    </div>
                ) : (
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-subtle">
                        <FileText className="size-5" />
                    </span>
                )}
                <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-fg">
                        {value ? value.name : currentName || (currentUrl ? 'File tersimpan' : 'Belum ada file')}
                    </p>
                    <p className="text-xs text-muted">{value ? `${(value.size / 1024 / 1024).toFixed(2)} MB` : hint}</p>
                    {currentUrl && !value && !image && (
                        <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-primary hover:underline">
                            Buka file
                        </a>
                    )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                    {value && (
                        <button type="button" onClick={() => onChange(null)} className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface-muted hover:text-fg" aria-label="Batalkan file">
                            <X className="size-4" />
                        </button>
                    )}
                    <label
                        htmlFor={id}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-surface px-3.5 text-[13px] font-semibold text-fg ring-1 ring-line-strong ring-inset hover:bg-surface-muted max-sm:h-8 max-sm:text-xs"
                    >
                        <Upload className="size-4" /> Pilih
                    </label>
                </div>
                <input
                    id={id}
                    type="file"
                    accept={accept}
                    className="sr-only"
                    onChange={(event) => {
                        onChange(event.target.files?.[0] ?? null);
                        setFailed(false);
                        event.target.value = '';
                    }}
                />
            </div>
            {error && (
                <p className="text-xs font-medium text-danger" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
