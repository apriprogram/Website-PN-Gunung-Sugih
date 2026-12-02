import { Badge } from '@/components/ui/badge';

/** Badge status akun (`tb_users.status`: 1 aktif, 0 nonaktif). */
export function UserStatusBadge({ status }: { status: number }) {
    return status === 1 ? (
        <Badge tone="success" dot>
            Aktif
        </Badge>
    ) : (
        <Badge tone="neutral" dot>
            Nonaktif
        </Badge>
    );
}
