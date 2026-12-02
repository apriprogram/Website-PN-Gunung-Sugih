import { cn } from '@/lib/cn';

import type { SiteShared } from './types';

const NETWORKS = {
    facebook: { label: 'Facebook', icon: 'fa-brands fa-facebook-f' },
    instagram: { label: 'Instagram', icon: 'fa-brands fa-instagram' },
    youtube: { label: 'YouTube', icon: 'fa-brands fa-youtube' },
    twitter: { label: 'X (Twitter)', icon: 'fa-brands fa-x-twitter' },
} as const;

type Network = keyof typeof NETWORKS;

/** Tautan media sosial resmi dari tabel `sosial_media` (nilai "#" sudah disaring di server). */
export function SocialLinks({ social, variant = 'light', compact = false }: { social: SiteShared['social']; variant?: 'light' | 'dark'; compact?: boolean }) {
    const entries = (Object.keys(NETWORKS) as Network[]).filter((network) => social[network]);

    if (entries.length === 0) {
        return <p className={cn('text-[13px]', variant === 'dark' ? 'text-white/60' : 'text-muted')}>Akun media sosial belum tersedia.</p>;
    }

    return (
        <ul className={cn('flex flex-wrap gap-2', !compact && variant === 'light' && 'flex-col')}>
            {entries.map((network) => {
                const { label, icon } = NETWORKS[network];
                return (
                    <li key={network}>
                        <a
                            href={social[network]}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={compact ? label : undefined}
                            className={cn(
                                'group flex items-center gap-3 transition-colors',
                                compact
                                    ? cn(
                                          'size-10 justify-center rounded-full',
                                          variant === 'dark' ? 'bg-white/10 text-white hover:bg-white hover:text-primary' : 'bg-surface text-fg ring-1 ring-line ring-inset hover:bg-primary hover:text-white hover:ring-primary',
                                      )
                                    : 'min-h-11 rounded-xl px-2 text-[13px] font-medium text-fg hover:bg-surface-muted',
                            )}
                        >
                            <span className={cn(!compact && 'flex size-8 items-center justify-center rounded-full bg-primary-soft text-primary group-hover:bg-primary group-hover:text-white')}>
                                <i className={icon} aria-hidden="true" />
                            </span>
                            {!compact && label}
                        </a>
                    </li>
                );
            })}
        </ul>
    );
}
