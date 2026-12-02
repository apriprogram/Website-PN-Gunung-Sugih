import clsx, { type ClassValue } from 'clsx';

/** Menggabungkan kelas kondisional. Tidak memakai tailwind-merge: untuk menimpa nilai di HP pakai `max-sm:`. */
export function cn(...inputs: ClassValue[]): string {
    return clsx(inputs);
}
