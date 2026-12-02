import { PostForm } from '@/components/admin/content/post-form';
import type { PostRow } from '@/components/admin/content/types';
import { PageHeader } from '@/components/admin/page-header';
import AdminLayout from '@/layouts/admin-layout';
import type { Option, PageProps } from '@/types';

interface Props {
    post: PostRow | null;
    categoryOptions: Option<number>[];
}

/** Tambah & ubah berita/artikel: `post === null` berarti tambah. */
export default function PostFormPage({ post, categoryOptions }: PageProps<Props>) {
    const isEdit = post !== null;
    const title = isEdit ? `Ubah ${post.categoryLabel.toLowerCase()}` : 'Tulis berita';

    return (
        <AdminLayout title={title} breadcrumbs={[{ label: 'Berita & Artikel', href: route('admin.posts.index') }, { label: isEdit ? 'Ubah' : 'Tambah' }]}>
            <PageHeader
                title={title}
                description={isEdit ? post.title : 'Berita kegiatan atau artikel. Simpan sebagai draf bila belum siap ditayangkan.'}
            />

            <PostForm
                record={post}
                categoryOptions={categoryOptions}
                defaultCategory={2}
                storeUrl={route('admin.posts.store')}
                updateUrl={(id) => route('admin.posts.update', id)}
                cancelUrl={route('admin.posts.index')}
                submitLabel="Simpan berita"
                file={{
                    field: 'image',
                    title: 'Gambar utama',
                    description: 'Tampil sebagai sampul di daftar & halaman berita.',
                    accept: 'image/jpeg,image/png,image/webp,image/gif',
                    hint: 'JPG, PNG, WEBP, atau GIF, maks. 4 MB.',
                    image: true,
                    maxMb: 4,
                }}
            />
        </AdminLayout>
    );
}
