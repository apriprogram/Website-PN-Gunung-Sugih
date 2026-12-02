import { router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

import { SortableList } from './sortable-list';

interface Props<T> {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: ReactNode;
    /** Urutan dari server; daftar lokal di-reset setiap kali data ini berubah. */
    items: T[];
    getKey: (item: T) => number;
    getLabel: (item: T) => string;
    renderItem: (item: T) => ReactNode;
    /** Rute POST penerima `ids[]` berurutan. */
    url: string;
    /** Data tambahan yang ikut dikirim (mis. `category_id`). */
    extraData?: Record<string, string | number>;
    /** Konten di atas daftar (mis. pilihan kategori). */
    header?: ReactNode;
    /** Ditampilkan bila `items` kosong. */
    empty?: ReactNode;
}

/** Modal "Atur urutan": urutkan dengan tombol naik/turun atau seret, lalu simpan sekali. */
export function ReorderModal<T>({ open, onClose, title, description, items, getKey, getLabel, renderItem, url, extraData, header, empty }: Props<T>) {
    const [order, setOrder] = useState(items);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Data server berubah (filter/hapus) atau modal dibuka ulang: mulai lagi dari urutan server.
    // Disinkronkan saat render (bukan useEffect) agar tidak ada render dengan daftar lama.
    const [synced, setSynced] = useState({ items, open });
    if (synced.items !== items || synced.open !== open) {
        setSynced({ items, open });
        setOrder(items);
        setError(null);
    }

    const dirty = order.length !== items.length || order.some((item, index) => getKey(item) !== getKey(items[index]));

    const save = () => {
        router.post(
            url,
            { ...extraData, ids: order.map(getKey) },
            {
                preserveScroll: true,
                preserveState: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: () => onClose(),
                onError: (errors) => setError(Object.values(errors)[0] ?? 'Urutan gagal disimpan.'),
            },
        );
    };

    return (
        <Modal
            open={open}
            onClose={() => !processing && onClose()}
            title={title}
            description={description}
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={processing}>
                        Batal
                    </Button>
                    <Button variant="dark" onClick={save} loading={processing} disabled={!dirty || order.length === 0}>
                        Simpan urutan
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-4">
                {header}
                {error && (
                    <p className="rounded-control bg-danger-soft px-3.5 py-2.5 text-[13px] font-medium text-danger" role="alert">
                        {error}
                    </p>
                )}
                {order.length === 0 ? (
                    empty
                ) : (
                    <>
                        <p className="text-xs text-muted">Seret baris atau pakai tombol panah. Perubahan baru tersimpan setelah menekan “Simpan urutan”.</p>
                        <SortableList items={order} onChange={setOrder} getKey={getKey} getLabel={getLabel} renderItem={renderItem} />
                    </>
                )}
            </div>
        </Modal>
    );
}
