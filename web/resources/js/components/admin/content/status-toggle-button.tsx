import { router } from '@inertiajs/react';
import { FilePen, Send } from 'lucide-react';
import { useState } from 'react';

import { IconButton } from '@/components/ui/icon-button';

interface Props {
    /** URL rute PATCH `*.status`. */
    url: string;
    status: number;
}

/** Tombol ikon Terbitkan ⇄ Jadikan draf (PATCH, filter & posisi gulir dipertahankan). */
export function StatusToggleButton({ url, status }: Props) {
    const [busy, setBusy] = useState(false);
    const published = status === 1;

    return (
        <IconButton
            label={published ? 'Jadikan draf' : 'Terbitkan'}
            icon={published ? <FilePen /> : <Send />}
            tone="primary"
            disabled={busy}
            onClick={() =>
                router.patch(url, {}, {
                    preserveScroll: true,
                    preserveState: true,
                    onStart: () => setBusy(true),
                    onFinish: () => setBusy(false),
                })
            }
        />
    );
}
