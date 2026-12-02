import { Link, router } from '@inertiajs/react';
import { Link2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Modal } from '@/components/ui/modal';

import type { PageRow } from './types';

/**
 * Hapus halaman dengan konfirmasi yang menyebut menu terkait.
 * - Masih ditautkan menu AKTIF → tidak bisa dihapus (menu akan jadi tautan 404); tampilkan menunya.
 * - Hanya menu nonaktif → boleh dihapus; tautan menu tersebut dilepas server.
 * Server tetap memeriksa ulang (PageService::deleteUnlessLinked).
 */
export function usePageDelete() {
    // `target` dipertahankan setelah ditutup agar isi dialog tidak hilang selama animasi tutup.
    const [target, setTarget] = useState<PageRow | null>(null);
    const [open, setOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const menus = target?.menus ?? [];
    const activeMenus = menus.filter((menu) => menu.active);
    const inactiveMenus = menus.filter((menu) => !menu.active);
    const blocked = activeMenus.length > 0;
    const close = () => !processing && setOpen(false);

    const dialog = (
        <>
            <Modal
                open={open && blocked}
                onClose={close}
                size="sm"
                title="Halaman belum dapat dihapus"
                footer={
                    <Button variant="secondary" onClick={close}>
                        Tutup
                    </Button>
                }
            >
                <div className="flex flex-col gap-3 text-sm text-muted">
                    <p>
                        <strong className="font-semibold text-fg">{target?.title}</strong> masih ditautkan dari menu navigasi aktif berikut. Ubah atau
                        nonaktifkan menunya terlebih dahulu agar pengunjung tidak menemui halaman kosong.
                    </p>
                    <ul className="flex flex-col gap-1.5">
                        {activeMenus.map((menu) => (
                            <li key={menu.id}>
                                <Link
                                    href={route('admin.menus.edit', menu.id)}
                                    className="inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline sm:min-h-0"
                                >
                                    <Link2 className="size-4" aria-hidden /> {menu.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </Modal>

            <ConfirmDialog
                open={open && !blocked}
                onClose={close}
                processing={processing}
                title="Hapus halaman ini?"
                description={
                    target && (
                        <div className="flex flex-col gap-2">
                            <p>
                                <strong className="font-semibold text-fg">{target.title}</strong> akan dihapus permanen beserta daftar lampirannya
                                (berkas arsip di server media tetap disimpan).
                            </p>
                            {inactiveMenus.length > 0 && (
                                <p>
                                    Tautan dari menu nonaktif <strong className="font-semibold text-fg">{inactiveMenus.map((menu) => menu.name).join(', ')}</strong>{' '}
                                    akan dilepas.
                                </p>
                            )}
                        </div>
                    )
                }
                onConfirm={() => {
                    if (!target) return;
                    router.delete(route('admin.pages.destroy', target.id), {
                        preserveScroll: true,
                        onStart: () => setProcessing(true),
                        onFinish: () => {
                            setProcessing(false);
                            setOpen(false);
                        },
                    });
                }}
            />
        </>
    );

    return {
        ask: (page: PageRow) => {
            setTarget(page);
            setOpen(true);
        },
        dialog,
    };
}
