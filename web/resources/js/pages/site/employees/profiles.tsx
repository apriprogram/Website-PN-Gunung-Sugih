import { Link } from '@inertiajs/react';
import { Award, History, Quote, UserRoundCheck } from 'lucide-react';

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
                    <div className="mx-auto flex max-w-5xl flex-col gap-8 sm:gap-10">
                        {employees.map((employee) => (
                            <article key={employee.id} className="grid gap-5 md:grid-cols-[260px_minmax(0,1fr)] md:gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
                                {/* Kartu identitas: foto, nama, jabatan, label jenis profil. */}
                                <aside className="self-start md:sticky md:top-32">
                                    <div className="card overflow-hidden p-0">
                                        <div className="bg-gradient-to-b from-primary-soft to-surface px-6 pt-6">
                                            <Portrait name={employee.name} src={employee.photo} className="mx-auto w-44 rounded-2xl shadow-[0_18px_30px_-18px_rgb(18_1_0/.45)] md:w-full" />
                                        </div>
                                        <div className="px-5 pt-4 pb-5 text-center">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold tracking-wide text-white uppercase">
                                                <Award className="size-3.5" aria-hidden />
                                                {title.replace('Profil ', '')}
                                            </span>
                                            <h2 className="mt-3 font-display text-lg leading-snug font-semibold text-fg sm:text-xl">{employee.name}</h2>
                                            {employee.position && <p className="mt-1 text-[13px] text-muted">{employee.position}</p>}
                                            {employee.category && !(employee.position ?? '').toLowerCase().includes(employee.category.toLowerCase()) && (
                                                <p className="mt-1 text-[12px] font-medium text-primary">{employee.category}</p>
                                            )}
                                        </div>
                                    </div>
                                </aside>

                                <div className="flex min-w-0 flex-col gap-5">
                                    {employee.description && (
                                        <section className="card p-5 sm:p-7">
                                            <h3 className="mb-4 flex items-center gap-2 font-display text-[15px] font-semibold text-fg">
                                                <History className="size-4 text-primary" aria-hidden /> Riwayat
                                            </h3>
                                            <HtmlContent html={employee.description} className="profile-timeline text-sm break-words" />
                                        </section>
                                    )}
                                    {employee.vision && (
                                        <section className="card relative overflow-hidden p-5 sm:p-7">
                                            <Quote className="absolute -top-2 right-4 size-20 text-primary/10" aria-hidden />
                                            <h3 className="mb-3 font-display text-[15px] font-semibold text-fg">Visi &amp; Misi</h3>
                                            <HtmlContent html={employee.vision} className="relative text-sm leading-relaxed text-fg" />
                                        </section>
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
