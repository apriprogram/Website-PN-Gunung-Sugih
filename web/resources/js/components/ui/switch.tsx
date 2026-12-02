import { Switch as HeadlessSwitch } from '@headlessui/react';

import { cn } from '@/lib/cn';

interface Props {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    description?: string;
    disabled?: boolean;
    className?: string;
}

export function Switch({ checked, onChange, label, description, disabled, className }: Props) {
    return (
        <label className={cn('flex cursor-pointer items-start justify-between gap-4', disabled && 'cursor-not-allowed opacity-60', className)}>
            <span className="flex flex-col">
                <span className="text-[13px] font-medium text-fg">{label}</span>
                {description && <span className="text-xs text-muted">{description}</span>}
            </span>
            <HeadlessSwitch
                checked={checked}
                onChange={onChange}
                disabled={disabled}
                className={cn(
                    'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors',
                    "max-sm:before:absolute max-sm:before:-inset-3 max-sm:before:content-['']",
                    checked ? 'bg-primary' : 'bg-line-strong',
                )}
            >
                <span className={cn('inline-block size-4 rounded-full bg-white transition-transform', checked ? 'translate-x-[18px]' : 'translate-x-0.5')} />
            </HeadlessSwitch>
        </label>
    );
}
