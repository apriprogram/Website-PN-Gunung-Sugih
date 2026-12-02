import { Link } from '@inertiajs/react';
import type { ComponentProps, MouseEvent, ReactNode } from 'react';

export function isExternalUrl(url: string): boolean {
    return /^(https?:)?\/\//i.test(url) || /^(mailto|tel):/i.test(url);
}

export function isInternalPath(url: string): boolean {
    return url.startsWith('/') && !url.startsWith('//');
}

interface Props extends Omit<ComponentProps<'a'>, 'href'> {
    href: string;
    /** Paksa buka di tab baru (mis. menu dengan `new_tab = 1`). Tautan luar selalu tab baru. */
    newTab?: boolean;
    children: ReactNode;
}

/**
 * Tautan pintar: path internal memakai Inertia <Link>, anchor (#…) dan tautan luar memakai <a>.
 * Tautan luar dibuka di tab baru dengan rel aman. Tautan "#" kosong tidak menggulir ke atas.
 */
export function SmartLink({ href, newTab, children, onClick, ...rest }: Props) {
    const external = isExternalUrl(href) && !/^(mailto|tel):/i.test(href);

    if (newTab || external) {
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} {...rest}>
                {children}
            </a>
        );
    }

    if (isInternalPath(href)) {
        return (
            <Link href={href} onClick={onClick as ((event: MouseEvent<Element>) => void) | undefined} {...(rest as object)}>
                {children}
            </Link>
        );
    }

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (href === '#') event.preventDefault();
        onClick?.(event);
    };

    return (
        <a href={href} onClick={handleClick} {...rest}>
            {children}
        </a>
    );
}
