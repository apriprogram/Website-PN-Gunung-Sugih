import { Badge, type BadgeTone } from '@/components/ui/badge';

import type { FaqCategory } from './types';

const tones: Record<FaqCategory, BadgeTone> = {
    umum: 'neutral',
    pidana: 'primary',
    perdata: 'gold',
    persidangan: 'info',
};

/** Badge kategori FAQ (umum/pidana/perdata/persidangan). */
export function FaqCategoryBadge({ category, label }: { category: FaqCategory | null; label: string | null }) {
    if (!category) return <span className="text-subtle">-</span>;

    return <Badge tone={tones[category]}>{label ?? category}</Badge>;
}
