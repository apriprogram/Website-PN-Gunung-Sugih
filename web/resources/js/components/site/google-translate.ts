/**
 * Alih bahasa memakai widget Google Translate (seperti website lama).
 * Skrip Google baru dimuat saat pengguna menekan tombol bahasa, bukan saat halaman dibuka.
 */

interface TranslateElementConstructor {
    new (options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean }, elementId: string): unknown;
}

declare global {
    interface Window {
        googleTranslateElementInit?: () => void;
        google?: { translate?: { TranslateElement: TranslateElementConstructor } };
    }
}

export const TRANSLATE_ELEMENT_ID = 'google_translate_element';

let loader: Promise<void> | null = null;
let domPatched = false;

/**
 * Google Translate mengganti text node, sehingga React kadang gagal melepas node lama saat navigasi.
 * Patch ini (pola umum dari isu React #11538) membuat removeChild/insertBefore toleran.
 */
function patchDomForTranslate() {
    if (domPatched || typeof Node === 'undefined') return;
    domPatched = true;

    const originalRemoveChild = Node.prototype.removeChild;
    Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
        if (child.parentNode !== this) return child;
        return originalRemoveChild.call(this, child) as T;
    };

    const originalInsertBefore = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, reference: Node | null): T {
        if (reference && reference.parentNode !== this) return node;
        return originalInsertBefore.call(this, node, reference) as T;
    };
}

function loadTranslate(): Promise<void> {
    if (loader) return loader;

    loader = new Promise<void>((resolve, reject) => {
        window.googleTranslateElementInit = () => {
            const TranslateElement = window.google?.translate?.TranslateElement;
            if (!TranslateElement) {
                reject(new Error('Google Translate tidak tersedia'));
                return;
            }
            new TranslateElement({ pageLanguage: 'id', includedLanguages: 'id,en', autoDisplay: false }, TRANSLATE_ELEMENT_ID);
            resolve();
        };

        const script = document.createElement('script');
        script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        script.async = true;
        script.onerror = () => {
            loader = null;
            reject(new Error('Gagal memuat Google Translate'));
        };
        document.head.appendChild(script);
    });

    return loader;
}

export async function translatePage(language: 'id' | 'en'): Promise<void> {
    // Halaman asli sudah berbahasa Indonesia: tidak perlu memuat apa pun.
    if (language === 'id' && loader === null) return;

    patchDomForTranslate();
    await loadTranslate();

    await new Promise<void>((resolve) => {
        let attempts = 0;
        let dispatched = 0;
        const timer = window.setInterval(() => {
            attempts += 1;
            const select = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
            const ready = select !== null && Array.from(select.options).some((option) => option.value === language);
            const applied = language === 'id' ? !document.documentElement.classList.contains('translated-ltr') : document.documentElement.classList.contains('translated-ltr');

            // Daftar bahasa widget Google dimuat bertahap: pilih bahasa setelah opsinya tersedia, ulangi bila belum diterapkan.
            if (select && ready && !applied && dispatched < 6 && attempts % 8 === 1) {
                select.value = language;
                select.dispatchEvent(new Event('change', { bubbles: true }));
                dispatched += 1;
            }

            // Daftar bahasa Google kadang baru tersedia setelah belasan detik pada koneksi lambat: tunggu hingga ±45 detik.
            if (applied || attempts > 180) {
                window.clearInterval(timer);
                resolve();
            }
        }, 250);
    });
}
