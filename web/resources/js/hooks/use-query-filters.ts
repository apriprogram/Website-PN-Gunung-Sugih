import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

type FilterValue = string | number | null | undefined;

/**
 * Sinkronkan filter tabel (pencarian, kategori, status) dengan query string.
 * Pencarian teks di-debounce 350ms. Halaman otomatis kembali ke 1 saat filter berubah.
 *
 * const { filters, setFilter } = useQueryFilters(route('admin.posts.index'), props.filters);
 */
export function useQueryFilters<T extends Record<string, FilterValue>>(url: string, initial: T) {
    const [filters, setFilters] = useState<T>(initial);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const apply = useCallback(
        (next: T) => {
            const query = Object.fromEntries(
                Object.entries(next).filter(([, value]) => value !== '' && value !== null && value !== undefined),
            );
            router.get(url, query, { preserveState: true, preserveScroll: true, replace: true });
        },
        [url],
    );

    const setFilter = useCallback(
        (key: keyof T, value: FilterValue, debounce = false) => {
            setFilters((prev) => {
                const next = { ...prev, [key]: value } as T;
                if (timer.current) clearTimeout(timer.current);
                if (debounce) {
                    timer.current = setTimeout(() => apply(next), 350);
                } else {
                    apply(next);
                }
                return next;
            });
        },
        [apply],
    );

    const reset = useCallback(() => {
        const empty = Object.fromEntries(Object.keys(initial).map((key) => [key, ''])) as T;
        setFilters(empty);
        apply(empty);
    }, [apply, initial]);

    useEffect(() => () => {
        if (timer.current) clearTimeout(timer.current);
    }, []);

    return { filters, setFilter, reset };
}
