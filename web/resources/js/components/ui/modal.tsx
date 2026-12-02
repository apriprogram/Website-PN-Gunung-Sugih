import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { IconButton } from './icon-button';

type Size = 'sm' | 'md' | 'lg' | 'xl';

const widths: Record<Size, string> = {
    sm: 'sm:max-w-md',
    md: 'sm:max-w-xl',
    lg: 'sm:max-w-3xl',
    xl: 'sm:max-w-5xl',
};

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    description?: ReactNode;
    size?: Size;
    footer?: ReactNode;
    children: ReactNode;
}

/**
 * Modal: header + divider + body + footer kanan. Di HP tampil sebagai bottom-sheet.
 * Lapisan melayang: satu-satunya tempat yang boleh memakai shadow-float.
 */
export function Modal({ open, onClose, title, description, size = 'md', footer, children }: ModalProps) {
    return (
        <Dialog open={open} onClose={onClose} className="relative z-50">
            <DialogBackdrop transition className="fixed inset-0 bg-ink/40 transition-opacity duration-200 data-closed:opacity-0" />
            <div className="fixed inset-0 flex items-end justify-center sm:items-center sm:p-6">
                <DialogPanel
                    transition
                    className={cn(
                        'flex max-h-[92svh] w-full flex-col overflow-hidden bg-surface shadow-float transition duration-200',
                        'rounded-t-panel data-closed:translate-y-6 data-closed:opacity-0 sm:rounded-panel sm:data-closed:translate-y-0 sm:data-closed:scale-95',
                        widths[size],
                    )}
                >
                    <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
                        <div className="min-w-0">
                            <DialogTitle className="text-base font-semibold tracking-tight text-fg">{title}</DialogTitle>
                            {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
                        </div>
                        <IconButton label="Tutup" icon={<X />} size="sm" onClick={onClose} className="-mr-1" />
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
                    {footer && (
                        <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6 sm:pb-4">
                            {footer}
                        </div>
                    )}
                </DialogPanel>
            </div>
        </Dialog>
    );
}
