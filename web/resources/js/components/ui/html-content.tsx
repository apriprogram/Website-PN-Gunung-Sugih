import DOMPurify from 'dompurify';
import { useMemo } from 'react';

import { cn } from '@/lib/cn';

const ALLOWED_IFRAME_HOSTS = ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com', 'drive.google.com', 'docs.google.com', 'www.google.com', 'maps.google.com'];

let hookInstalled = false;

function installHook() {
    if (hookInstalled) return;
    hookInstalled = true;
    // Hanya iframe dari layanan tepercaya (YouTube, Google Drive/Docs/Maps) yang boleh tampil.
    DOMPurify.addHook('uponSanitizeElement', (node, data) => {
        if (data.tagName !== 'iframe') return;
        const element = node as Element;
        try {
            const host = new URL(element.getAttribute('src') ?? '', window.location.href).hostname;
            if (!ALLOWED_IFRAME_HOSTS.includes(host)) element.parentNode?.removeChild(element);
        } catch {
            element.parentNode?.removeChild(element);
        }
    });
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
        if (node.tagName === 'A' && node.getAttribute('href')?.startsWith('http')) {
            node.setAttribute('target', '_blank');
            node.setAttribute('rel', 'noopener noreferrer');
        }
    });
}

/** Menampilkan HTML dari database setelah disanitasi (anti-XSS). */
export function HtmlContent({ html, className }: { html: string | null | undefined; className?: string }) {
    const clean = useMemo(() => {
        installHook();
        return DOMPurify.sanitize(html ?? '', {
            ADD_TAGS: ['iframe'],
            ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'target'],
        });
    }, [html]);

    return <div className={cn('prose-content', className)} dangerouslySetInnerHTML={{ __html: clean }} />;
}
