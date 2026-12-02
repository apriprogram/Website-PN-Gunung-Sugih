/** Bentuk data dari App\Http\Resources\Admin\PostResource (berita & artikel). */
export interface PostRow {
    id: number;
    title: string;
    slug: string | null;
    category: number | null;
    categoryLabel: string;
    status: number;
    statusLabel: string | null;
    image: string | null;
    imageUrl: string | null;
    hits: number;
    datePost: string | null;
    /** Tanggal tayang `YYYY-MM-DD` (tanpa zona waktu) untuk form & tampilan. */
    datePostDate: string | null;
    lastUpdate: string | null;
    /** Hanya ada di show/edit (kolom tidak dimuat di tabel). */
    seoDescription?: string | null;
    /** HTML mentah untuk editor. */
    content?: string | null;
    /** HTML dengan tautan lama yang sudah disesuaikan, untuk modal Lihat. */
    contentHtml?: string;
    author?: string | null;
    publicUrl: string;
}

/** Bentuk data dari App\Http\Resources\Admin\AnnouncementResource. */
export interface AnnouncementRow extends PostRow {
    /** Gambar kecil untuk tabel: lampiran gambar atau gambar pertama di isi. */
    thumbnailUrl: string | null;
    attachment: string | null;
    attachmentUrl: string | null;
    attachmentExtension: string | null;
    attachmentIsImage: boolean;
}

export interface PageMenu {
    id: number;
    name: string;
    active: boolean;
}

/** Bentuk data dari App\Http\Resources\Admin\PageFileResource. */
export interface PageFileRow {
    id: number;
    name: string;
    url: string | null;
    extension: string | null;
    uploadedAt: string | null;
}

/** Bentuk data dari App\Http\Resources\Admin\PageResource. */
export interface PageRow {
    id: number;
    title: string;
    /** Gambar pertama di isi halaman (thumbnail tabel). */
    thumbnailUrl?: string | null;
    status: number;
    statusLabel: string | null;
    hits: number;
    datePost: string | null;
    lastUpdate: string | null;
    seoDescription?: string | null;
    content?: string | null;
    contentHtml?: string;
    author?: string | null;
    menus?: PageMenu[];
    files?: PageFileRow[];
    filesCount?: number;
    publicUrl: string;
}
