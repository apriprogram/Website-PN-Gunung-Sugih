/** Props bersama dari App\Http\Middleware\HandleInertiaRequests. */
export interface AuthUser {
    id: number;
    username: string;
    name: string;
    email: string;
    photo: string | null;
}

export interface SharedProps {
    app: {
        name: string;
        shortName: string;
        institution: string;
        logo: string;
        logoSmall: string;
        mediaUrl: string;
    };
    auth: { user: AuthUser | null };
    flash: { success?: string | null; error?: string | null };
    errors: Record<string, string>;
    [key: string]: unknown;
}

export type PageProps<T extends object = object> = SharedProps & T;

export interface Option<V extends string | number = string | number> {
    value: V;
    label: string;
}

/** Bentuk JSON paginator Laravel (`->paginate()->withQueryString()`, dibungkus Resource collection atau tidak). */
export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

export interface Paginated<T> {
    data: T[];
    meta: PaginationMeta;
    links?: { first: string | null; last: string | null; prev: string | null; next: string | null };
}
