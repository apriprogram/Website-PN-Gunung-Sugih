import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { resolve } from 'node:path';
import prefixer from 'postcss-prefix-selector';
import { defineConfig } from 'vite';

/**
 * CSS navbar & hero website lama dipakai apa adanya agar tampilannya identik,
 * tetapi seluruh selektornya dikurung di bawah `.pn-legacy` supaya tidak bocor
 * ke section dan halaman baru.
 */
const legacyScope = prefixer({
    prefix: '.pn-legacy',
    includeFiles: [/legacy[\\/]public-modern\.css$/],
    transform(prefix: string, selector: string, prefixedSelector: string) {
        if (/^(html|:root)(\s|$)/.test(selector)) {
            return selector.replace(/^(html|:root)(\s+body)?/, prefix);
        }
        if (/^body(\s|$|\.|:|\[)/.test(selector)) {
            return selector.replace(/^body/, prefix);
        }
        return prefixedSelector;
    },
});

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/js/app.tsx'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    css: {
        postcss: {
            plugins: [legacyScope],
        },
    },
    resolve: {
        alias: {
            '@': resolve(__dirname, 'resources/js'),
            'ziggy-js': resolve(__dirname, 'vendor/tightenco/ziggy'),
        },
    },
    server: {
        watch: {
            // storage/ (unggahan, cache, folder test) dan vendor/ tidak perlu dipantau; di Windows watcher
            // menahan handle folder sehingga folder test Storage::fake tidak bisa dihapus.
            ignored: ['**/storage/**', '**/vendor/**', '**/tests/**', '**/public/hotspot/**'],
        },
    },
});
