import { router, useForm } from '@inertiajs/react';
import { Paperclip, Trash2, Upload, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';

import { FileTypeIcon } from './thumbnail';
import type { PageFileRow } from './types';

const ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.jpg,.jpeg,.png';
const EXTENSIONS = ACCEPT.split(',').map((ext) => ext.slice(1));
const MAX_FILE_MB = 20;
/** Batas total per unggahan (post_max_size server 40 MB, sisakan ruang). */
const MAX_TOTAL_MB = 38;

interface Props {
    pageId: number;
    files: PageFileRow[];
    maxFiles: number;
}

/**
 * Panel lampiran dokumen di halaman ubah: unggah satu/beberapa berkas & hapus lampiran.
 * Kunjungan memakai `preserveState` agar perubahan form halaman yang belum disimpan tidak hilang.
 */
export function PageFilesPanel({ pageId, files, maxFiles }: Props) {
    const [dragActive, setDragActive] = useState(false);
    const inputId = useId();
    const form = useForm<{ files: File[] }>({ files: [] });
    const [localError, setLocalError] = useState<string | null>(null);
    const [target, setTarget] = useState<PageFileRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    const serverErrors = Object.values(form.errors as Record<string, string>);

    const addFiles = (list: FileList | null) => {
        if (!list) return;
        const picked = Array.from(list);
        const invalid = picked.filter((file) => !EXTENSIONS.includes(extensionOf(file.name)));
        const tooBig = picked.filter((file) => file.size > MAX_FILE_MB * 1024 * 1024);
        const accepted = picked.filter((file) => !invalid.includes(file) && !tooBig.includes(file));
        const next = [...form.data.files, ...accepted].slice(0, maxFiles);

        const messages: string[] = [];
        if (invalid.length) messages.push(`${invalid.map((f) => f.name).join(', ')}: format tidak didukung.`);
        if (tooBig.length) messages.push(`${tooBig.map((f) => f.name).join(', ')}: melebihi ${MAX_FILE_MB} MB.`);
        if (form.data.files.length + accepted.length > maxFiles) messages.push(`Maksimal ${maxFiles} berkas sekali unggah.`);

        setLocalError(messages.length ? messages.join(' ') : null);
        form.clearErrors();
        form.setData('files', next);
    };

    const removeSelected = (index: number) => {
        form.setData(
            'files',
            form.data.files.filter((_, i) => i !== index),
        );
        setLocalError(null);
    };

    const totalMb = form.data.files.reduce((sum, file) => sum + file.size, 0) / 1024 / 1024;

    const upload = (event: FormEvent) => {
        event.preventDefault();
        if (totalMb > MAX_TOTAL_MB) {
            setLocalError(`Total ukuran ${totalMb.toFixed(1)} MB melebihi ${MAX_TOTAL_MB} MB per unggahan. Unggah dalam beberapa kali.`);
            return;
        }
        form.post(route('admin.pages.files.store', pageId), {
            forceFormData: true,
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                form.reset();
                setLocalError(null);
            },
        });
    };

    const confirmDelete = () => {
        if (!target) return;
        router.delete(route('admin.pages.files.destroy', { page: pageId, file: target.id }), {
            preserveScroll: true,
            preserveState: true,
            onStart: () => setDeleting(true),
            onFinish: () => {
                setDeleting(false);
                setTarget(null);
            },
        });
    };

    return (
        <Card as="section">
            <CardHeader
                title="Lampiran dokumen"
                description={`PDF, Word, Excel, PowerPoint, ZIP/RAR, JPG/PNG — maks. ${MAX_FILE_MB} MB per berkas. Tampil sebagai daftar unduhan di halaman.`}
            />
            <CardBody className="flex flex-col gap-5">
                <form onSubmit={upload} className="flex flex-col gap-3" noValidate>
                    <label
                        htmlFor={inputId}
                        onDragOver={(event) => {
                            event.preventDefault();
                            setDragActive(true);
                        }}
                        onDragLeave={(event) => {
                            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragActive(false);
                        }}
                        onDrop={(event) => {
                            event.preventDefault();
                            setDragActive(false);
                            addFiles(event.dataTransfer.files);
                        }}
                        className={cn(
                            'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-7 text-center transition-colors',
                            dragActive ? 'border-primary bg-primary-soft' : 'border-line-strong bg-surface-muted/40 hover:border-primary/50 hover:bg-primary-soft/40',
                            (localError || serverErrors.length > 0) && !dragActive && 'border-danger',
                        )}
                    >
                        <span className={cn('flex size-12 items-center justify-center rounded-full bg-surface text-primary ring-1 ring-line transition-transform', dragActive && 'scale-110')}>
                            <Upload className="size-5" aria-hidden />
                        </span>
                        <span className="text-[13px] font-semibold text-fg">{dragActive ? 'Lepaskan berkas di sini' : 'Seret & lepas berkas, atau klik untuk memilih'}</span>
                        <span className="text-xs text-muted">Bisa memilih beberapa sekaligus (maks. {maxFiles}).</span>
                    </label>
                    <input
                        id={inputId}
                        type="file"
                        multiple
                        accept={ACCEPT}
                        className="sr-only"
                        onChange={(event) => {
                            addFiles(event.target.files);
                            event.target.value = '';
                        }}
                    />

                    {form.data.files.length > 0 && (
                        <ul className="flex flex-col gap-2">
                            {form.data.files.map((file, index) => (
                                <li key={`${file.name}-${index}`} className="flex items-center gap-3 rounded-control bg-surface-muted px-3 py-2">
                                    <FileTypeIcon extension={extensionOf(file.name)} className="size-4 shrink-0 text-muted" />
                                    <span className="min-w-0 flex-1 truncate text-[13px] text-fg">{file.name}</span>
                                    <span className="shrink-0 text-xs text-muted tabular-nums">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                                    <IconButton label={`Batalkan ${file.name}`} icon={<X />} size="xs" onClick={() => removeSelected(index)} />
                                </li>
                            ))}
                        </ul>
                    )}

                    {(localError || serverErrors.length > 0) && (
                        <div className="flex flex-col gap-1" role="alert">
                            {localError && <p className="text-xs font-medium text-danger">{localError}</p>}
                            {serverErrors.map((message) => (
                                <p key={message} className="text-xs font-medium text-danger">
                                    {message}
                                </p>
                            ))}
                        </div>
                    )}

                    {form.data.files.length > 0 && (
                        <div className="flex justify-end">
                            <Button type="submit" variant="dark" size="sm" loading={form.processing} icon={<Upload className="size-4" />}>
                                Unggah {form.data.files.length} berkas
                            </Button>
                        </div>
                    )}
                </form>

                {files.length === 0 ? (
                    <EmptyState icon={<Paperclip />} title="Belum ada lampiran" className="py-6" />
                ) : (
                    <ul className="divide-y divide-line rounded-2xl ring-1 ring-line ring-inset">
                        {files.map((file) => (
                            <li key={file.id} className="flex items-center gap-3 px-4 py-2.5">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                    <FileTypeIcon extension={file.extension} className="size-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    {file.url ? (
                                        <a
                                            href={file.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block truncate text-[13px] font-medium text-fg hover:text-primary hover:underline"
                                        >
                                            {file.name}
                                        </a>
                                    ) : (
                                        <span className="block truncate text-[13px] font-medium text-fg">{file.name}</span>
                                    )}
                                    <span className="text-xs text-muted">{formatDateTime(file.uploadedAt)}</span>
                                </span>
                                <IconButton label={`Hapus ${file.name}`} icon={<Trash2 />} tone="danger" onClick={() => setTarget(file)} />
                            </li>
                        ))}
                    </ul>
                )}
            </CardBody>

            <ConfirmDialog
                open={target !== null}
                onClose={() => !deleting && setTarget(null)}
                onConfirm={confirmDelete}
                processing={deleting}
                title="Hapus lampiran ini?"
                description={
                    target && (
                        <>
                            <strong className="font-semibold text-fg">{target.name}</strong> akan dihapus dari daftar lampiran halaman. Berkas arsip di server media tetap disimpan.
                        </>
                    )
                }
            />
        </Card>
    );
}

function extensionOf(name: string): string {
    const index = name.lastIndexOf('.');
    return index >= 0 ? name.slice(index + 1).toLowerCase() : '';
}
