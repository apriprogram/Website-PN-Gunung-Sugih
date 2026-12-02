/** Bentuk data dari App\Http\Resources\Admin\* milik kelompok Sistem. */

export type FaqCategory = 'umum' | 'pidana' | 'perdata' | 'persidangan';

/** FaqResource */
export interface FaqRow {
    id: number;
    question: string;
    answer: string | null;
    category: FaqCategory | null;
    categoryLabel: string | null;
    creator?: string | null;
    createdAt: string | null;
    updatedAt: string | null;
}

export type MenuLinkType = 'page' | 'external' | 'auto';

/** NavigationMenuResource */
export interface MenuRow {
    id: number;
    parentId: number;
    name: string;
    slug: string | null;
    linkType: MenuLinkType;
    linkTypeLabel: string;
    pageId: number | null;
    page?: { id: number; title: string; status: number } | null;
    externalLink: string | null;
    url: string;
    href: string | null;
    newTab: boolean;
    opensNewTab: boolean;
    status: number;
    parent?: { id: number; name: string } | null;
    childrenCount?: number;
    date: string | null;
    updatedAt: string | null;
}

/** Simpul pohon dari NavigationMenuResource::tree(). */
export interface MenuNode extends MenuRow {
    depth: number;
    /** Induk sudah tidak ada di database (data lama). */
    orphan: boolean;
    /** false = hanya ditampilkan sebagai konteks karena turunannya cocok dengan filter. */
    matched: boolean;
    childrenCount: number;
    children: MenuNode[];
}

/** ContactServiceResource */
export interface ContactServiceRow {
    id: number;
    name: string;
    description: string | null;
    phone: string | null;
    whatsappNumber: string | null;
    whatsappUrl: string | null;
    telUrl: string | null;
    datePost: string | null;
    lastUpdate: string | null;
}

/** IntegrityZoneResource */
export interface IntegrityZoneRow {
    id: number;
    name: string;
    description: string | null;
    excerpt: string;
    slug: string;
}

/** UserResource */
export interface UserRow {
    id: number;
    username: string;
    email: string;
    fullName: string | null;
    name: string;
    status: number;
    photo: string | null;
    photoFile: string | null;
    lastLogin: string | null;
    isSelf: boolean;
    activitiesCount?: number;
    loginHistory?: { id: number; ip: string | null; userAgent: string | null; at: string | null }[];
}

/** ActivityResource */
export interface ActivityRow {
    id: number;
    module: string | null;
    moduleLabel: string;
    modelId: number | null;
    activity: string | null;
    userId: number | null;
    user?: { id: number; name: string; username: string; photo: string | null } | null;
    createdAt: string | null;
}
