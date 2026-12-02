/**
 * Ubah HTML lama (mis. deskripsi slide dari editor CMS lama) menjadi teks polos untuk Textarea.
 * Paragraf dan <br> dipertahankan sebagai baris baru; tag lain dibuang.
 */
export function htmlToPlainText(html: string | null | undefined): string {
    const source = (html ?? '').trim();
    if (source === '' || !/<[a-z][\s\S]*>|&[a-z#0-9]+;/i.test(source)) return source;

    const withBreaks = source
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
        .replace(/<li[^>]*>/gi, '• ');
    const doc = new DOMParser().parseFromString(withBreaks, 'text/html');

    return (doc.body.textContent ?? '')
        .replaceAll(String.fromCharCode(160), ' ') // &nbsp;
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}
