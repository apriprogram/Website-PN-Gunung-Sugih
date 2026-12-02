/** Bentuk data dari App\Http\Resources\Admin\EmployeeResource. */
export interface EmployeeRow {
    id: number;
    name: string;
    nip: string | null;
    grade: string | null;
    position: string | null;
    categoryId: number | null;
    category?: { id: number; title: string } | null;
    /** 0 tidak ada, 1 Role Model, 2 Agen Perubahan. */
    roleModel: number;
    roleModelLabel: string | null;
    sort: number | null;
    photo: string | null;
    photoUrl: string | null;
    /** HTML (riwayat jabatan dari editor). */
    description: string | null;
    /** HTML. */
    visionMission: string | null;
}

/** App\Http\Resources\Admin\EmployeeCategoryResource. */
export interface EmployeeCategoryRow {
    id: number;
    title: string;
    sort: number | null;
    employeesCount?: number;
}

/** App\Http\Resources\Admin\SlideResource. */
export interface SlideRow {
    id: number;
    title: string;
    description: string | null;
    /** Nilai mentah kolom `button` (boleh berisi placeholder `{url}`). */
    button: string | null;
    /** Tautan siap klik, null bila kosong/tidak valid. */
    buttonUrl: string | null;
    sort: number | null;
    image: string | null;
    imageUrl: string | null;
    userId: number | null;
    dateTime: string | null;
}

/** App\Http\Resources\Admin\GalleryItemResource. */
export interface GalleryItemRow {
    id: number;
    albumId: number;
    title: string;
    description: string | null;
    link: string | null;
    image: string | null;
    imageUrl: string | null;
    dateUpload: string | null;
}

/** App\Http\Resources\Admin\AlbumResource. */
export interface AlbumRow {
    id: number;
    name: string;
    status: number;
    visible: boolean;
    position: string;
    positionLabel: string;
    effect: string;
    effectLabel: string;
    sort: number | null;
    itemsCount?: number;
    coverUrl?: string | null;
    items?: GalleryItemRow[];
}

/** Badge Role Model / Agen Perubahan (kolom `pegawai.rolemodel`). */
export const roleModelTone: Record<number, 'gold' | 'info' | undefined> = { 1: 'gold', 2: 'info' };
