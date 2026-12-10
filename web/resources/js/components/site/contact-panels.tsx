import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { ReactNode } from 'react';

import { buttonClasses } from '@/components/ui/button';
import { cn } from '@/lib/cn';

import type { SiteShared } from './types';

function Panel({ icon, title, children, className }: { icon: ReactNode; title: string; children: ReactNode; className?: string }) {
    return (
        <div className={cn('card flex flex-col gap-3 p-5 sm:p-6', className)}>
            <span className="flex size-10 items-center justify-center rounded-full bg-primary-soft text-primary [&_svg]:size-[18px]">{icon}</span>
            <h3 className="font-display text-base font-semibold text-fg">{title}</h3>
            <div className="flex flex-1 flex-col gap-2 text-sm text-muted">{children}</div>
        </div>
    );
}

/** Kartu alamat, layanan kontak (tabel call_service), email/WhatsApp, dan jam layanan. */
export function ContactPanels({ site }: { site: SiteShared }) {
    const services = site.services.filter((service) => service.phone || service.description);

    return (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <Panel icon={<MapPin />} title="Alamat Kantor">
                <p className="leading-relaxed text-fg">{site.contact.address}</p>
                <a href={site.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonClasses({ variant: 'secondary', size: 'sm' }), 'mt-auto self-start')}>
                    Buka di Google Maps
                </a>
            </Panel>

            <Panel icon={<Phone />} title="Layanan Kontak">
                {services.length === 0 && <p>Belum ada nomor layanan.</p>}
                <ul className="flex flex-col gap-3">
                    {services.map((service) => (
                        <li key={service.id}>
                            <p className="font-semibold text-fg">{service.name}</p>
                            {service.description && <p className="text-[13px]">{service.description}</p>}
                            {service.phone && (
                                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[13px]">
                                    <a href={`tel:${service.phone}`} className="font-medium text-primary hover:underline">
                                        {service.phone}
                                    </a>
                                    {service.whatsapp && (
                                        <a href={`https://wa.me/${service.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-success hover:underline">
                                            <MessageCircle className="size-3.5" aria-hidden /> Chat WhatsApp
                                        </a>
                                    )}
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </Panel>

            <Panel icon={<Mail />} title="Email & PTSP Online">
                {site.contact.email && (
                    <a href={`mailto:${site.contact.email}`} className="font-medium break-all text-fg hover:text-primary">
                        {site.contact.email}
                    </a>
                )}
                {site.contact.whatsappUrl && <p className="text-[13px]">Konsultasi layanan PTSP melalui asisten virtual WhatsApp.</p>}
                {site.contact.whatsappUrl && (
                    <a href={site.contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonClasses({ variant: 'primary', size: 'sm' }), 'mt-auto self-start')}>
                        <MessageCircle className="size-4" aria-hidden /> WhatsApp PTSP
                    </a>
                )}
            </Panel>

            <Panel icon={<Clock />} title="Jam Layanan">
                <dl className="divide-y divide-line">
                    {site.workHours.map((row) => (
                        <div key={row.day} className="flex items-center justify-between gap-3 py-2 first:pt-0">
                            <dt className="text-[13px]">{row.day}</dt>
                            <dd className="font-semibold text-fg tabular-nums">{row.time}</dd>
                        </div>
                    ))}
                </dl>
                <p className="text-xs text-subtle">Waktu Indonesia Barat (WIB).</p>
            </Panel>
        </div>
    );
}
