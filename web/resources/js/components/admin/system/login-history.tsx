import { LogIn } from 'lucide-react';

import { formatDateTime, relativeTime } from '@/lib/format';

import type { UserRow } from './types';

type Item = NonNullable<UserRow['loginHistory']>[number];

/** Daftar riwayat login (tabel `login_record`): waktu, alamat IP, dan peramban. */
export function LoginHistory({ items }: { items: Item[] }) {
    if (items.length === 0) {
        return <p className="rounded-2xl bg-surface-muted px-4 py-3 text-sm text-muted">Belum ada riwayat login.</p>;
    }

    return (
        <ol className="divide-y divide-line rounded-2xl ring-1 ring-line ring-inset">
            {items.map((item) => (
                <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted">
                        <LogIn className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
                            <span className="font-medium text-fg">{formatDateTime(item.at)}</span>
                            <span className="text-xs text-subtle">{relativeTime(item.at)}</span>
                        </p>
                        <p className="truncate text-xs text-muted" title={item.userAgent ?? undefined}>
                            {item.ip ? <span className="font-mono">{item.ip}</span> : 'IP tidak tercatat'}
                            {item.userAgent && <> · {item.userAgent}</>}
                        </p>
                    </div>
                </li>
            ))}
        </ol>
    );
}
