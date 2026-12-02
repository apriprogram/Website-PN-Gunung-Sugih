import { router } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { Button } from './button';
import { Modal } from './modal';

interface ConfirmDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title?: string;
    description?: ReactNode;
    confirmLabel?: string;
    processing?: boolean;
}

export function ConfirmDialog({
    open,
    onClose,
    onConfirm,
    title = 'Hapus data ini?',
    description = 'Data yang dihapus tidak dapat dikembalikan.',
    confirmLabel = 'Ya, hapus',
    processing,
}: ConfirmDialogProps) {
    return (
        <Modal
            open={open}
            onClose={onClose}
            size="sm"
            title={title}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={processing}>
                        Batal
                    </Button>
                    <Button variant="danger" onClick={onConfirm} loading={processing}>
                        {confirmLabel}
                    </Button>
                </>
            }
        >
            <div className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger">
                    <TriangleAlert className="size-5" aria-hidden />
                </span>
                <div className="text-sm text-muted">{description}</div>
            </div>
        </Modal>
    );
}

/**
 * Hook hapus data dengan konfirmasi.
 *
 * const del = useDeleteConfirm();
 * <IconButton onClick={() => del.ask(route('admin.posts.destroy', row.id), row.title)} … />
 * {del.dialog}
 */
export function useDeleteConfirm() {
    const [target, setTarget] = useState<{ url: string; name?: string } | null>(null);
    const [processing, setProcessing] = useState(false);

    const dialog = (
        <ConfirmDialog
            open={target !== null}
            onClose={() => !processing && setTarget(null)}
            processing={processing}
            description={
                target?.name ? (
                    <>
                        <strong className="font-semibold text-fg">{target.name}</strong> akan dihapus permanen. Lanjutkan?
                    </>
                ) : undefined
            }
            onConfirm={() => {
                if (!target) return;
                router.delete(target.url, {
                    preserveScroll: true,
                    onStart: () => setProcessing(true),
                    onFinish: () => {
                        setProcessing(false);
                        setTarget(null);
                    },
                });
            }}
        />
    );

    return { ask: (url: string, name?: string) => setTarget({ url, name }), dialog };
}
