import { router, useForm } from '@inertiajs/react';
import { FileWarning, ImagePlus, Images, Pencil, Trash2, Upload, X } from 'lucide-react';
import type { DragEvent, FormEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { IconButton } from '@/components/ui/icon-button';
import { Input, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/cn';
import { formatDate, formatNumber } from '@/lib/format';

import { Lightbox } from './lightbox';
import { MediaImage } from './media-image';
import type { GalleryItemRow } from './types';

interface Props {
    albumId: number;
    items: GalleryItemRow[];
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 8 * 1024 * 1024;
// Satu permintaan dibatasi agar tetap di bawah post_max_size (40 MB) & max_file_uploads (20) PHP.
const BATCH_MAX_FILES = 10;
const BATCH_MAX_BYTES = 30 * 1024 * 1024;

const visitOptions = { preserveScroll: true, preserveState: true } as const;

interface PendingFile {
    key: string;
    file: File;
    preview: string;
    error: string | null;
}

function checkFile(file: File): string | null {
    if (!ACCEPTED_TYPES.includes(file.type)) return 'Format harus JPG, PNG, atau WEBP.';
    if (file.size > MAX_FILE_BYTES) return 'Ukuran melebihi 8 MB.';
    return null;
}

function toBatches(files: PendingFile[]): PendingFile[][] {
    const batches: PendingFile[][] = [];
    let current: PendingFile[] = [];
    let bytes = 0;
    for (const item of files) {
        if (current.length > 0 && (current.length >= BATCH_MAX_FILES || bytes + item.file.size > BATCH_MAX_BYTES)) {
            batches.push(current);
            current = [];
            bytes = 0;
        }
        current.push(item);
        bytes += item.file.size;
    }
    if (current.length > 0) batches.push(current);
    return batches;
}

/** Pengelola foto album di halaman ubah album: unggah banyak, ubah keterangan, hapus, dan pratinjau besar. */
export function GalleryManager({ albumId, items }: Props) {
    const inputId = useId();
    const [pending, setPending] = useState<PendingFile[]>([]);
    const [dragActive, setDragActive] = useState(false);
    const [progress, setProgress] = useState<{ done: number; total: number; percent: number } | null>(null);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [editing, setEditing] = useState<GalleryItemRow | null>(null);
    const [deleting, setDeleting] = useState<GalleryItemRow | null>(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

    // Bersihkan object URL pratinjau saat komponen dilepas.
    const pendingRef = useRef(pending);
    pendingRef.current = pending;
    useEffect(() => () => pendingRef.current.forEach((item) => item.preview && URL.revokeObjectURL(item.preview)), []);

    const addFiles = (list: FileList | File[]) => {
        setUploadError(null);
        const next = Array.from(list).map((file) => ({
            key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
            file,
            // Pratinjau hanya untuk gambar; file lain ditampilkan sebagai ikon peringatan.
            preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
            error: checkFile(file),
        }));
        setPending((prev) => [...prev, ...next]);
    };

    const removePending = (key: string) => {
        setPending((prev) => {
            const target = prev.find((item) => item.key === key);
            if (target?.preview) URL.revokeObjectURL(target.preview);
            return prev.filter((item) => item.key !== key);
        });
    };

    const clearPending = () => {
        pending.forEach((item) => item.preview && URL.revokeObjectURL(item.preview));
        setPending([]);
        setUploadError(null);
    };

    const postBatch = (batch: PendingFile[]) =>
        new Promise<boolean>((resolve) => {
            let ok = false;
            router.post(
                route('admin.albums.items.store', albumId),
                { images: batch.map((item) => item.file) },
                {
                    ...visitOptions,
                    forceFormData: true,
                    onProgress: (event) => setProgress((prev) => (prev ? { ...prev, percent: event?.percentage ?? prev.percent } : prev)),
                    onSuccess: () => {
                        ok = true;
                    },
                    onError: (errors) => setUploadError(Object.values(errors)[0] ?? 'Foto gagal diunggah.'),
                    onFinish: () => resolve(ok),
                },
            );
        });

    const upload = async () => {
        const valid = pending.filter((item) => item.error === null);
        if (valid.length === 0) return;
        setUploadError(null);
        setProgress({ done: 0, total: valid.length, percent: 0 });

        let done = 0;
        for (const batch of toBatches(valid)) {
            const ok = await postBatch(batch);
            if (!ok) break;
            done += batch.length;
            const uploaded = new Set(batch.map((item) => item.key));
            batch.forEach((item) => item.preview && URL.revokeObjectURL(item.preview));
            setPending((prev) => prev.filter((item) => !uploaded.has(item.key)));
            setProgress({ done, total: valid.length, percent: 0 });
        }
        setProgress(null);
    };

    const onDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setDragActive(false);
        if (event.dataTransfer.files.length > 0) addFiles(event.dataTransfer.files);
    };

    const confirmDelete = () => {
        if (!deleting) return;
        router.delete(route('admin.albums.items.destroy', [albumId, deleting.id]), {
            ...visitOptions,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    };

    const validCount = pending.filter((item) => item.error === null).length;
    const uploading = progress !== null;

    return (
        <Card>
            <CardHeader
                title={`Foto dalam album (${formatNumber(items.length)})`}
                description="Unggah beberapa foto sekaligus. Klik foto untuk melihat ukuran besar."
            />
            <CardBody className="flex flex-col gap-5">
                <div
                    onDragOver={(event) => {
                        event.preventDefault();
                        setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={onDrop}
                    className={cn(
                        'flex flex-col items-center gap-3 rounded-2xl px-4 py-6 text-center ring-1 ring-line-strong ring-dashed ring-inset transition-colors',
                        dragActive && 'bg-primary-soft ring-2 ring-primary',
                    )}
                >
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-subtle">
                        <ImagePlus className="size-6" aria-hidden />
                    </span>
                    <div>
                        <p className="text-sm font-medium text-fg">Seret foto ke sini atau pilih dari perangkat</p>
                        <p className="mt-0.5 text-xs text-muted">JPG, PNG, atau WEBP · maks. 8 MB per foto</p>
                    </div>
                    <label
                        htmlFor={inputId}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-surface px-4 text-[13px] font-semibold text-fg ring-1 ring-line-strong ring-inset hover:bg-surface-muted"
                    >
                        <Upload className="size-4" aria-hidden /> Pilih foto
                    </label>
                    <input
                        id={inputId}
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={uploading}
                        onChange={(event) => {
                            if (event.target.files) addFiles(event.target.files);
                            event.target.value = '';
                        }}
                    />
                </div>

                {pending.length > 0 && (
                    <div className="flex flex-col gap-3">
                        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
                            {pending.map((item) => (
                                <li key={item.key} className="relative">
                                    {item.preview ? (
                                        <img
                                            src={item.preview}
                                            alt={item.file.name}
                                            className={cn('aspect-square w-full rounded-xl object-cover', item.error && 'opacity-40')}
                                        />
                                    ) : (
                                        <span className="flex aspect-square w-full items-center justify-center rounded-xl bg-danger-soft text-danger">
                                            <FileWarning className="size-6" aria-hidden />
                                        </span>
                                    )}
                                    {!uploading && (
                                        // IconButton sudah `relative`, jadi posisi absolut diberikan lewat pembungkus.
                                        <div className="absolute top-1 right-1">
                                            <IconButton label={`Batalkan ${item.file.name}`} icon={<X />} size="xs" bordered onClick={() => removePending(item.key)} />
                                        </div>
                                    )}
                                    <p className={cn('mt-1 truncate text-[11px]', item.error ? 'font-medium text-danger' : 'text-muted')} title={item.error ?? item.file.name}>
                                        {item.error ?? item.file.name}
                                    </p>
                                </li>
                            ))}
                        </ul>

                        {uploadError && (
                            <p className="rounded-control bg-danger-soft px-3.5 py-2.5 text-[13px] font-medium text-danger" role="alert">
                                {uploadError}
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-muted" aria-live="polite">
                                {uploading
                                    ? `Mengunggah… ${progress.done}/${progress.total} foto selesai${progress.percent ? ` (${progress.percent}%)` : ''}`
                                    : `${validCount} foto siap diunggah${pending.length > validCount ? `, ${pending.length - validCount} tidak valid` : ''}.`}
                            </p>
                            <div className="flex gap-2">
                                <Button variant="secondary" onClick={clearPending} disabled={uploading} className="flex-1 sm:flex-none">
                                    Batal
                                </Button>
                                <Button variant="dark" onClick={upload} loading={uploading} disabled={validCount === 0} icon={<Upload className="size-4" />} className="flex-1 sm:flex-none">
                                    Unggah {validCount} foto
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {items.length === 0 ? (
                    <EmptyState icon={<Images />} title="Album masih kosong" description="Foto yang diunggah akan tampil di sini." className="py-8" />
                ) : (
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {items.map((item, index) => (
                            <li key={item.id} className="flex min-w-0 flex-col gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setLightboxIndex(index)}
                                    className="block overflow-hidden rounded-xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                                    aria-label={`Lihat foto ${item.title || index + 1}`}
                                >
                                    <MediaImage src={item.imageUrl} alt={item.title || 'Foto galeri'} className="aspect-square w-full transition-transform hover:scale-[1.02]" fallbackLabel="File tidak ada" />
                                </button>
                                <div className="flex items-start gap-1">
                                    <div className="min-w-0 flex-1">
                                        <p className={cn('truncate text-[13px] font-medium', item.title ? 'text-fg' : 'text-subtle')}>{item.title || 'Tanpa judul'}</p>
                                        <p className="text-[11px] text-muted">{formatDate(item.dateUpload)}</p>
                                    </div>
                                    <IconButton label="Ubah keterangan" icon={<Pencil />} tone="primary" onClick={() => setEditing(item)} />
                                    <IconButton label="Hapus foto" icon={<Trash2 />} tone="danger" onClick={() => setDeleting(item)} />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </CardBody>

            <CaptionModal key={editing?.id ?? 'none'} albumId={albumId} item={editing} onClose={() => setEditing(null)} />

            <ConfirmDialog
                open={deleting !== null}
                onClose={() => !deleteProcessing && setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Hapus foto ini?"
                description="Foto dikeluarkan dari album dan tidak tampil lagi di website. File aslinya tetap disimpan di server media sebagai arsip."
            />

            <Lightbox
                images={items.map((item) => ({ id: item.id, url: item.imageUrl, title: item.title, description: item.description }))}
                index={lightboxIndex}
                onIndexChange={setLightboxIndex}
            />
        </Card>
    );
}

function CaptionModal({ albumId, item, onClose }: { albumId: number; item: GalleryItemRow | null; onClose: () => void }) {
    const form = useForm({ title: item?.title ?? '', description: item?.description ?? '', link: item?.link ?? '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!item) return;
        form.put(route('admin.albums.items.update', [albumId, item.id]), { ...visitOptions, onSuccess: onClose });
    };

    return (
        <Modal
            open={item !== null}
            onClose={() => !form.processing && onClose()}
            title="Ubah keterangan foto"
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={form.processing}>
                        Batal
                    </Button>
                    <Button type="submit" form="caption-form" variant="dark" loading={form.processing}>
                        Simpan
                    </Button>
                </>
            }
        >
            {item && (
                <form id="caption-form" onSubmit={submit} className="flex flex-col gap-4 sm:flex-row" noValidate>
                    <MediaImage src={item.imageUrl} alt={item.title || 'Foto galeri'} className="aspect-square w-28 shrink-0 self-start rounded-xl sm:w-40" />
                    <div className="flex min-w-0 flex-1 flex-col gap-4">
                        <Field label="Judul" error={form.errors.title} hint="Maks. 100 karakter.">
                            {(field) => <Input {...field} value={form.data.title} maxLength={100} onChange={(event) => form.setData('title', event.target.value)} />}
                        </Field>
                        <Field label="Keterangan" error={form.errors.description} hint={`${form.data.description.length}/160 karakter.`}>
                            {(field) => <Textarea {...field} rows={3} value={form.data.description} maxLength={160} onChange={(event) => form.setData('description', event.target.value)} />}
                        </Field>
                        <Field label="Tautan" error={form.errors.link} hint="Opsional. Diawali https:// atau / (halaman situs ini). Domain tanpa https:// dilengkapi otomatis.">
                            {(field) => <Input {...field} value={form.data.link} maxLength={255} inputMode="url" placeholder="https://" onChange={(event) => form.setData('link', event.target.value)} />}
                        </Field>
                    </div>
                </form>
            )}
        </Modal>
    );
}
