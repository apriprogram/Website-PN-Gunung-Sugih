import { PostForm } from '@/components/admin/content/post-form';
import type { AnnouncementRow } from '@/components/admin/content/types';
import AdminLayout from '@/layouts/admin-layout';
import type { Option, PageProps } from '@/types';

interface Props {
    announcement: AnnouncementRow | null;
    categoryOptions: Option<number>[];
}

/** Tambah & ubah pengumuman: `announcement === null` berarti tambah. */
export default function AnnouncementFormPage({ announcement, categoryOptions }: PageProps<Props>) {
    const isEdit = announcement !== null;
    const title = isEdit ? 'Ubah pengumuman' : 'Buat pengumuman';

    return (
        <AdminLayout
            title={title}
            breadcrumbs={[
                {
                    label: 'Pengumuman',
                    href: route('admin.announcements.index'),
                },
                { label: isEdit ? 'Ubah' : 'Tambah' },
            ]}
        >
            <PostForm
                title={title}
                description={isEdit ? announcement.title : 'Pilih kategori yang sesuai agar pengumuman tampil di daftar yang tepat di website.'}
                record={announcement}
                categoryOptions={categoryOptions}
                defaultCategory=""
                storeUrl={route('admin.announcements.store')}
                updateUrl={(id) => route('admin.announcements.update', id)}
                cancelUrl={route('admin.announcements.index')}
                submitLabel="Simpan pengumuman"
                file={{
                    field: 'attachment',
                    title: 'Lampiran',
                    description: 'Opsional. Dokumen atau gambar pengumuman yang dapat diunduh pengunjung.',
                    accept: '.pdf,.zip,.rar,.jpg,.jpeg,.png,.webp',
                    hint: 'PDF, ZIP, RAR, JPG, PNG, atau WEBP, maks. 10 MB.',
                    image: false,
                    maxMb: 10,
                }}
            />
        </AdminLayout>
    );
}
