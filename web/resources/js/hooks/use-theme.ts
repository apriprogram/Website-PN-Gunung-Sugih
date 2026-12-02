import { useCallback, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'pngs-admin-theme';

function readTheme(): Theme {
    if (typeof window === 'undefined') return 'light';
    return window.localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
}

/** Mode terang/gelap panel admin (disimpan di localStorage). Website publik selalu terang. */
export function useTheme(enabled = true) {
    const [theme, setTheme] = useState<Theme>(readTheme);

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('dark', enabled && theme === 'dark');
        return () => root.classList.remove('dark');
    }, [theme, enabled]);

    const toggle = useCallback(() => {
        setTheme((current) => {
            const next = current === 'dark' ? 'light' : 'dark';
            window.localStorage.setItem(STORAGE_KEY, next);
            return next;
        });
    }, []);

    return { theme, toggle };
}
