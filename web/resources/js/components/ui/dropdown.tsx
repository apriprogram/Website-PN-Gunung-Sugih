import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { Link } from '@inertiajs/react';
import { MoreHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export interface DropdownItem {
    label: string;
    icon?: ReactNode;
    onClick?: () => void;
    href?: string;
    external?: boolean;
    danger?: boolean;
    hidden?: boolean;
}

interface Props {
    items: DropdownItem[];
    label?: string;
    trigger?: ReactNode;
    align?: 'start' | 'end';
}

/** Menu aksi baris tabel (titik tiga). */
export function Dropdown({ items, label = 'Aksi lainnya', trigger, align = 'end' }: Props) {
    const itemClass = (danger?: boolean) =>
        cn(
            'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium [&_svg]:size-4',
            danger ? 'text-danger data-focus:bg-danger-soft' : 'text-fg data-focus:bg-surface-muted',
        );

    return (
        <Menu>
            <MenuButton
                aria-label={label}
                className="relative inline-flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-fg data-open:bg-surface-muted"
            >
                {trigger ?? <MoreHorizontal className="size-4" />}
            </MenuButton>
            <MenuItems
                anchor={align === 'end' ? 'bottom end' : 'bottom start'}
                transition
                className="z-50 min-w-44 rounded-xl bg-surface p-1 shadow-float ring-1 ring-line [--anchor-gap:6px] focus:outline-none data-closed:scale-95 data-closed:opacity-0"
            >
                {items
                    .filter((item) => !item.hidden)
                    .map((item) => (
                        <MenuItem key={item.label}>
                            {item.href ? (
                                item.external ? (
                                    <a href={item.href} target="_blank" rel="noopener noreferrer" className={itemClass(item.danger)}>
                                        {item.icon}
                                        {item.label}
                                    </a>
                                ) : (
                                    <Link href={item.href} className={itemClass(item.danger)}>
                                        {item.icon}
                                        {item.label}
                                    </Link>
                                )
                            ) : (
                                <button type="button" onClick={item.onClick} className={itemClass(item.danger)}>
                                    {item.icon}
                                    {item.label}
                                </button>
                            )}
                        </MenuItem>
                    ))}
            </MenuItems>
        </Menu>
    );
}
