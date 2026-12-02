import { formatDate, toDateInput } from '@/lib/format';

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Rentang tanggal tayang, sama dengan aturan server (ValidatesContent). */
export const DATE_MIN = '2000-01-01';
export const DATE_MAX = '2100-12-31';

/**
 * Ubah tanggal kalender `YYYY-MM-DD` (tanpa zona waktu) menjadi Date lokal.
 * `new Date('2026-10-20')` dibaca sebagai UTC sehingga di browser barat UTC bergeser sehari; ini tidak.
 */
function parseCalendarDate(value: string | null | undefined): Date | null {
    const match = value ? CALENDAR_DATE.exec(value) : null;
    return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
}

/** "20 Okt 2026" dari tanggal kalender, sama di zona waktu mana pun. */
export function formatCalendarDate(value: string | null | undefined, fallback = '-'): string {
    return formatDate(parseCalendarDate(value), fallback);
}

/** Tanggal hari ini menurut browser, untuk nilai awal `<input type="date">`. */
export function todayInput(): string {
    return toDateInput(new Date());
}
