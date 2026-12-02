import { router, usePage } from '@inertiajs/react';
import { CircleCheck, CircleX, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/cn';
import type { SharedProps } from '@/types';

interface Toast {
    id: number;
    tone: 'success' | 'error';
    message: string;
}

const DURATION_MS = 4500;

/** Menampilkan flash `success`/`error` dari server sebagai toast di pojok layar. */
export function FlashToaster() {
    const { flash } = usePage<SharedProps>().props;
    const [toasts, setToasts] = useState<Toast[]>([]);
    const counter = useRef(0);

    const dismiss = useCallback((id: number) => setToasts((prev) => prev.filter((toast) => toast.id !== id)), []);

    const push = useCallback((incoming: SharedProps['flash']) => {
        const next: Toast[] = [];
        if (incoming.success) next.push({ id: ++counter.current, tone: 'success', message: incoming.success });
        if (incoming.error) next.push({ id: ++counter.current, tone: 'error', message: incoming.error });
        if (next.length > 0) setToasts((prev) => [...prev, ...next]);
    }, []);

    // Flash pada muatan halaman pertama.
    useEffect(() => {
        push(flash);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Flash pada setiap kunjungan Inertia berikutnya (termasuk pesan yang sama berturut-turut).
    useEffect(
        () =>
            router.on('success', (event) => {
                push((event.detail.page.props as unknown as SharedProps).flash);
            }),
        [push],
    );

    return (
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-end">
            {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
            ))}
        </div>
    );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
    // Timer milik masing-masing toast, tidak terganggu kunjungan halaman lain.
    useEffect(() => {
        const timer = setTimeout(() => onDismiss(toast.id), DURATION_MS);
        return () => clearTimeout(timer);
    }, [toast.id, onDismiss]);

    return (
        <div role="status" className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-float">
            {toast.tone === 'success' ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-gold" /> : <CircleX className="mt-0.5 size-4 shrink-0 text-red-300" />}
            <p className={cn('flex-1', toast.tone === 'error' && 'text-red-100')}>{toast.message}</p>
            <button type="button" aria-label="Tutup notifikasi" onClick={() => onDismiss(toast.id)} className="text-white/60 hover:text-white">
                <X className="size-4" />
            </button>
        </div>
    );
}
