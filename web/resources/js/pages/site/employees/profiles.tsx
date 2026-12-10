import { Link } from '@inertiajs/react';
import { Quote, UserRoundCheck } from 'lucide-react';

import { Portrait } from '@/components/site/employee-card';
import { PageHero } from '@/components/site/page-hero';
import type { Employee } from '@/components/site/types';
import { EmptyState } from '@/components/ui/empty-state';
import { HtmlContent } from '@/components/ui/html-content';
import SiteLayout from '@/layouts/site-layout';
import { cn } from '@/lib/cn';

interface Props {
    title: string;
    description: string;
    employees: Employee[];
    links: { label: string; url: string; active: boolean }[];
}

/** Profil Role Model / Agen Perubahan: foto, jabatan, deskripsi, dan visi-misi. */
export default function EmployeeProfiles({ title, description, employees, links }: Props) {
    return (
        <SiteLayout title={title} description={description}>
            <PageHero title={title} description={description} breadcrumbs={[{ label: 'Tentang Pengadilan' }, { label: title }]}>
                <nav aria-label="Jenis profil" className="mt-6 flex flex-wrap gap-2">
                    {links.map((link) => (
                        <Link
                            key={link.url}
                            href={link.url}
                            aria-current={link.active ? 'page' : undefined}
                            className={cn(
                                'inline-flex h-10 items-center rounded-full px-4 text-[13px] font-semibold transition-colors',
                                link.active ? 'bg-primary text-white' : 'bg-surface text-fg ring-1 ring-line-strong ring-inset hover:text-primary',
                            )}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>
            </PageHero>

            <section className="container-page py-12 sm:py-16">
                {employees.length === 0 ? (
                    <div className="card">
                        <EmptyState icon={<UserRoundCheck />} title="Belum ada profil" description="Profil akan ditampilkan setelah ditetapkan oleh pimpinan." />
                    </div>
                ) : (
                    <div className="mx-auto flex max-w-5xl flex-col gap-6">
                        {employees.map((employee) => (
                            <article key={employee.id} className="card grid gap-6 p-5 sm:p-7 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
                                <div className="self-start md:sticky md:top-36">
                                    <Portrait name={employee.name} src={employee.photo} className="mx-auto w-40 rounded-2xl sm:w-48 md:w-full" />
                                </div>
                                <div className="min-w-0">
                                    <header className="border-b border-line pb-4 text-center md:text-left">
                                        <h2 className="font-display text-xl leading-tight font-semibold text-fg sm:text-2xl">{employee.name}</h2>
                                        {employee.position && <p className="mt-1 text-sm text-muted">{employee.position}</p>}
                                        {employee.category && employee.category !== employee.position?.split('/')[0]?.trim() && (
                                            <span className="mt-2 inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">{employee.category}</span>
                                        )}
                                    </header>
                                    {employee.description && <HtmlContent html={employee.description} className="mt-5 text-sm leading-relaxed break-words" />}
                                    {employee.vision && (
                                        <div className="mt-6 flex gap-3 rounded-2xl bg-primary-soft p-4 text-primary sm:p-5">
                                            <Quote className="mt-1 size-4 shrink-0" aria-hidden />
                                            <HtmlContent html={employee.vision} className="text-sm text-fg" />
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </SiteLayout>
    );
}
