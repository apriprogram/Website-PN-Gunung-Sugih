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
                    <div className="grid gap-5 lg:grid-cols-2">
                        {employees.map((employee) => (
                            <article key={employee.id} className="card flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
                                <Portrait name={employee.name} src={employee.photo} className="mx-auto w-40 shrink-0 rounded-2xl sm:mx-0 sm:w-44" />
                                <div className="min-w-0 flex-1">
                                    <h2 className="font-display text-lg font-semibold text-fg">{employee.name}</h2>
                                    {employee.position && <p className="text-sm text-muted">{employee.position}</p>}
                                    {employee.category && <p className="mt-0.5 text-xs text-subtle">{employee.category}</p>}
                                    {employee.description && <HtmlContent html={employee.description} className="mt-4 text-sm" />}
                                    {employee.vision && (
                                        <div className="mt-4 flex gap-3 rounded-2xl bg-primary-soft p-4 text-primary">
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
