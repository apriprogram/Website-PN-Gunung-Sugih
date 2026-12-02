import { Search, X } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { formatNumber } from '@/lib/format';

interface Tab {
    value: string;
    label: string;
    count?: number;
}

interface Props {
    tabs?: Tab[];
    tabLabel?: string;
    activeTab?: string;
    onTabChange?: (value: string) => void;
    search: string;
    onSearchChange: (value: string) => void;
    placeholder: string;
    total?: number;
    unit?: string;
}

/** Baris filter daftar publik: tab kategori + kolom cari (debounce dilakukan pemanggil). */
export function ListToolbar({ tabs, tabLabel = 'Kategori', activeTab = '', onTabChange, search, onSearchChange, placeholder, total, unit }: Props) {
    return (
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                {tabs && tabs.length > 1 && onTabChange && (
                    <Segmented label={tabLabel} items={tabs} value={activeTab} onChange={onTabChange} className="self-start" />
                )}
                {total !== undefined && (
                    <p className="text-[13px] text-muted">
                        <span className="font-semibold text-fg">{formatNumber(total)}</span> {unit}
                    </p>
                )}
            </div>
            <div className="w-full lg:max-w-sm">
                <Input
                    type="search"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder={placeholder}
                    aria-label={placeholder}
                    leading={<Search />}
                    trailing={
                        search ? (
                            <button type="button" onClick={() => onSearchChange('')} aria-label="Hapus pencarian" className="flex text-subtle hover:text-fg">
                                <X />
                            </button>
                        ) : undefined
                    }
                />
            </div>
        </div>
    );
}
