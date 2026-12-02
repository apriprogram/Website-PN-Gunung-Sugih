import type { route as routeFn } from 'ziggy-js';

declare global {
    /** Helper rute Laravel (Ziggy). Contoh: route('admin.posts.edit', post.id). */
    const route: typeof routeFn;
}

declare module 'postcss-prefix-selector';
