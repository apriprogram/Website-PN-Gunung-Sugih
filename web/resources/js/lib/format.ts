const LOCALE = 'id-ID';

function toDate(value: string | Date | null | undefined): Date | null {
    if (!value) return null;
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

/** 20 Okt 2026 */
export function formatDate(value: string | Date | null | undefined, fallback = '-'): string {
    const date = toDate(value);
    return date ? date.toLocaleDateString(LOCALE, { day: '2-digit', month: 'short', year: 'numeric' }) : fallback;
}

/** Senin, 20 Oktober 2026 */
export function formatLongDate(value: string | Date | null | undefined, fallback = '-'): string {
    const date = toDate(value);
    return date
        ? date.toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        : fallback;
}

/** 20 Okt 2026, 14.05 */
export function formatDateTime(value: string | Date | null | undefined, fallback = '-'): string {
    const date = toDate(value);
    return date
        ? date.toLocaleString(LOCALE, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : fallback;
}

/** Nilai untuk <input type="date">: 2026-10-20 */
export function toDateInput(value: string | Date | null | undefined): string {
    const date = toDate(value);
    if (!date) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatNumber(value: number | null | undefined): string {
    return new Intl.NumberFormat(LOCALE).format(value ?? 0);
}

/** "3 menit yang lalu" */
export function relativeTime(value: string | Date | null | undefined): string {
    const date = toDate(value);
    if (!date) return '-';
    const seconds = Math.round((date.getTime() - Date.now()) / 1000);
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ['year', 31536000],
        ['month', 2592000],
        ['week', 604800],
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60],
    ];
    const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });
    for (const [unit, size] of units) {
        if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
    }
    return 'baru saja';
}

export function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export function stripHtml(html: string | null | undefined, length = 160): string {
    const text = (html ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}
