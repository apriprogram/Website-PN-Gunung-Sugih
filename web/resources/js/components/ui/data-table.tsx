import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { EmptyState } from './empty-state';

export interface Column<T> {
    key: string;
    header: ReactNode;
    cell: (row: T) => ReactNode;
    className?: string;
    /** Sembunyikan kolom di tampilan kartu HP. */
    hideOnMobile?: boolean;
    align?: 'left' | 'right' | 'center';
}

interface Props<T> {
    rows: T[];
    columns: Column<T>[];
    rowKey: (row: T) => string | number;
    /** Kolom aksi di ujung kanan (desktop) / bawah kartu (HP). */
    actions?: (row: T) => ReactNode;
    empty?: ReactNode;
    /** Konten utama kartu di HP (judul). Default: kolom pertama. */
    mobileTitle?: (row: T) => ReactNode;
    onRowClick?: (row: T) => void;
    /** Bila diisi, tampilkan kolom "No" berurutan mulai angka ini (mis. `meta.from` paginator). */
    startNumber?: number | null;
}

/**
 * Tabel data responsif. ≥ 768px: tabel dengan header `bg-surface-muted` uppercase 11px.
 * < 768px: kartu bertumpuk agar halaman tidak melebar.
 */
export function DataTable<T>({ rows, columns: dataColumns, rowKey, actions, empty, mobileTitle, onRowClick, startNumber }: Props<T>) {
    if (rows.length === 0) {
        return <>{empty ?? <EmptyState />}</>;
    }

    const alignClass = (align?: Column<T>['align']) => (align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left');
    const [first, ...rest] = dataColumns;
    const numbered = startNumber !== undefined && startNumber !== null;
    const numberOf = new Map(rows.map((row, index) => [row, (startNumber ?? 1) + index]));
    // Kolom "No" hanya di tabel desktop; kartu HP menampilkan nomor di depan judul.
    const columns: Column<T>[] = numbered
        ? [
              {
                  key: '__no',
                  header: 'No',
                  align: 'center',
                  className: 'w-14',
                  cell: (row) => <span className="text-muted tabular-nums">{numberOf.get(row)}</span>,
              },
              ...dataColumns,
          ]
        : dataColumns;

    return (
        <>
            <div className="hidden px-3 md:block">
                <table className="w-full border-separate border-spacing-0 font-display text-sm">
                    <thead>
                        <tr>
                            {columns.map((column, index) => (
                                <th
                                    key={column.key}
                                    scope="col"
                                    className={cn(
                                        'bg-surface-muted px-4 py-3 text-[11px] font-semibold tracking-wide text-muted uppercase',
                                        index === 0 && 'rounded-l-xl',
                                        !actions && index === columns.length - 1 && 'rounded-r-xl',
                                        alignClass(column.align),
                                        column.className,
                                    )}
                                >
                                    {column.header}
                                </th>
                            ))}
                            {actions && (
                                <th scope="col" className="rounded-r-xl bg-surface-muted px-4 py-3 text-right">
                                    <span className="sr-only">Aksi</span>
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr
                                key={rowKey(row)}
                                onClick={onRowClick ? () => onRowClick(row) : undefined}
                                className={cn('group', onRowClick && 'cursor-pointer')}
                            >
                                {columns.map((column) => (
                                    <td
                                        key={column.key}
                                        className={cn('border-b border-line px-4 py-3.5 align-middle text-fg group-last:border-0', alignClass(column.align), column.className)}
                                    >
                                        {column.cell(row)}
                                    </td>
                                ))}
                                {actions && (
                                    <td className="border-b border-line px-4 py-3.5 text-right group-last:border-0" onClick={(event) => event.stopPropagation()}>
                                        <div className="flex items-center justify-end gap-1">{actions(row)}</div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <ul className="divide-y divide-line font-display md:hidden">
                {rows.map((row) => (
                    <li key={rowKey(row)} className="flex flex-col gap-2 px-4 py-4" onClick={onRowClick ? () => onRowClick(row) : undefined}>
                        <div className="flex gap-2 text-sm font-medium text-fg">
                            {numbered && <span className="shrink-0 text-muted tabular-nums">{numberOf.get(row)}.</span>}
                            <div className="min-w-0">{mobileTitle ? mobileTitle(row) : first?.cell(row)}</div>
                        </div>
                        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                            {(mobileTitle ? dataColumns : rest)
                                .filter((column) => !column.hideOnMobile)
                                .map((column) => (
                                    <div key={column.key} className="min-w-0">
                                        <dt className="text-[11px] font-medium tracking-wide text-subtle uppercase">{column.header}</dt>
                                        <dd className="truncate text-[13px] text-fg">{column.cell(row)}</dd>
                                    </div>
                                ))}
                        </dl>
                        {actions && (
                            <div className="-mx-1 flex items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
                                {actions(row)}
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}
