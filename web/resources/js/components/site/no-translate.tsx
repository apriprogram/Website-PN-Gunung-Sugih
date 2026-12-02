import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/**
 * Nama diri (aplikasi Mahkamah Agung, inovasi, nama pengadilan) yang tidak boleh diterjemahkan oleh
 * Google Translate — baik fitur "Alih Bahasa" situs maupun terjemahan otomatis browser.
 */
export function NoTranslate({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <span translate="no" className={cn('notranslate', className)}>
            {children}
        </span>
    );
}

/** Nama aplikasi/layanan yang sering muncul sebagai label menu dari database (mis. "E-Learning", "E-BROSUR"). */
const PROPER_NAME_PATTERN = /\b(e-?court|e-?berpadu|e-?raterang|e-?learning|e-?brosur|sipp|jdih|lpse|siwas|sisuper|simabara|abadi|gunsu)\b/i;

/** Apakah label (mis. dari menu_navigasi) adalah nama aplikasi/layanan yang harus tetap asli. */
export function isProperName(label: string): boolean {
    return PROPER_NAME_PATTERN.test(label);
}

/** Bungkus label dengan NoTranslate bila berupa nama aplikasi/layanan. */
export function MaybeNoTranslate({ label }: { label: string }) {
    return isProperName(label) ? <NoTranslate>{label}</NoTranslate> : <>{label}</>;
}
