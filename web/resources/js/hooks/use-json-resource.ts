import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Ambil satu data (JSON Resource `{ data: … }`) dari rute `show` untuk modal "Lihat data".
 * Permintaan sebelumnya dibatalkan saat data lain dibuka, sehingga modal tidak menampilkan data yang salah.
 *
 * const viewer = useJsonResource<Video>();
 * viewer.open(route('admin.videos.show', row.id), row);
 * <Modal open={viewer.isOpen} onClose={viewer.close}>{viewer.data && …}</Modal>
 */
export function useJsonResource<T>() {
    const [isOpen, setOpen] = useState(false);
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const controller = useRef<AbortController | null>(null);

    const open = useCallback(async (url: string, initial?: T) => {
        controller.current?.abort();
        const current = new AbortController();
        controller.current = current;

        setOpen(true);
        setError(null);
        setData(initial ?? null);
        setLoading(true);
        try {
            const response = await fetch(url, {
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'same-origin',
                signal: current.signal,
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const json = (await response.json()) as { data: T };
            if (controller.current === current) setData(json.data);
        } catch (exception) {
            if (current.signal.aborted) return;
            setError('Data gagal dimuat. Coba lagi.');
            void exception;
        } finally {
            if (controller.current === current) setLoading(false);
        }
    }, []);

    const close = useCallback(() => {
        controller.current?.abort();
        controller.current = null;
        setLoading(false);
        setOpen(false);
    }, []);

    useEffect(() => () => controller.current?.abort(), []);

    return { isOpen, data, loading, error, open, close };
}
