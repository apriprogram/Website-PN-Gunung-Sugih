import { Search } from 'lucide-react';

import { Input, Select } from '@/components/ui/input';
import type { Option } from '@/types';

interface Props {
    search: string;
    onSearch: (value: string) => void;
    searchLabel: string;
    searchPlaceholder: string;
    /** Bila diisi, tampilkan pilihan status (Terbit/Draf) di sebelah pencarian. */
    status?: string;
    onStatus?: (value: string) => void;
    statusOptions?: Option<number>[];
    /** Urutkan berdasarkan (sort by). */
    sort?: string;
    onSort?: (value: string) => void;
    sortOptions?: Option<string>[];
    /** Jumlah data yang ditampilkan per halaman. */
    perPage?: string;
    onPerPage?: (value: string) => void;
    perPageOptions?: number[];
}

/** Baris atas tabel konten: pencarian (debounce di useQueryFilters) + filter status, urutan, dan jumlah data opsional. */
export function TableToolbar({ search, onSearch, searchLabel, searchPlaceholder, status, onStatus, statusOptions, sort, onSort, sortOptions, perPage, onPerPage, perPageOptions }: Props) {
    return (
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between sm:p-5">
            <Input
                type="search"
                aria-label={searchLabel}
                placeholder={searchPlaceholder}
                leading={<Search />}
                className="w-full lg:max-w-sm"
                value={search}
                onChange={(event) => onSearch(event.target.value)}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
                {statusOptions && onStatus && (
                    <Select
                        aria-label="Filter status"
                        className="sm:w-44"
                        placeholder="Semua status"
                        options={statusOptions}
                        value={status ?? ''}
                        onChange={(event) => onStatus(event.target.value)}
                    />
                )}
                {sortOptions && onSort && (
                    <label className="flex items-center gap-2 text-[13px] whitespace-nowrap text-muted">
                        Urutkan
                        <Select aria-label="Urutkan berdasarkan" className="sm:w-52" options={sortOptions} value={sort ?? ''} onChange={(event) => onSort(event.target.value)} />
                    </label>
                )}
                {perPageOptions && onPerPage && (
                    <label className="flex items-center gap-2 text-[13px] whitespace-nowrap text-muted">
                        Tampilkan
                        <Select
                            aria-label="Jumlah data per halaman"
                            className="w-24"
                            options={perPageOptions.map((value) => ({ value: String(value), label: String(value) }))}
                            value={perPage ?? ''}
                            onChange={(event) => onPerPage(event.target.value)}
                        />
                        data
                    </label>
                )}
            </div>
        </div>
    );
}
