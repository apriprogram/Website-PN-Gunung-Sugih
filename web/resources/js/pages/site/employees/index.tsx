import { Link } from '@inertiajs/react';
import { Search, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { EmployeeCard } from '@/components/site/employee-card';
import { PageHero } from '@/components/site/page-hero';
import type { Employee } from '@/components/site/types';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import SiteLayout from '@/layouts/site-layout';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

interface Category {
    id: number;
    title: string;
    count: number;
    url: string;
}

interface Props {
    employees: Employee[];
    categories: Category[];
    activeCategory: { id: number; title: string } | null;
}

export default function EmployeesIndex({ employees, categories, activeCategory }: Props) {
    const [term, setTerm] = useState('');
    const title = activeCategory ? activeCategory.title : 'Profil Hakim & Pegawai';

    const filtered = useMemo(() => {
        const query = term.trim().toLowerCase();
        if (!query) return employees;
        return employees.filter((employee) => [employee.name, employee.position, employee.category].some((value) => value?.toLowerCase().includes(query)));
    }, [employees, term]);

    // Kelompokkan per kategori mengikuti urutan kategori.
    const groups = useMemo(() => {
        const order = new Map(categories.map((category, index) => [category.id, index]));
        const map = new Map<string, { title: string; order: number; items: Employee[] }>();
        for (const employee of filtered) {
            const key = String(employee.categoryId ?? 0);
            const group = map.get(key) ?? { title: employee.category ?? 'Lainnya', order: order.get(employee.categoryId ?? -1) ?? 999, items: [] };
            group.items.push(employee);
            map.set(key, group);
        }
        return [...map.values()].sort((a, b) => a.order - b.order);
    }, [filtered, categories]);

    const chipClass = (active: boolean) =>
        cn(
            'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors',
            active ? 'bg-primary text-white' : 'bg-surface text-muted ring-1 ring-line ring-inset hover:text-fg',
        );

    return (
        <SiteLayout title={title} description="Profil pimpinan, hakim, dan pegawai Pengadilan Negeri Gunung Sugih.">
            <PageHero
                title={title}
                description="Pimpinan, hakim, kepaniteraan, kesekretariatan, dan pegawai Pengadilan Negeri Gunung Sugih."
                breadcrumbs={activeCategory ? [{ label: 'Profil Hakim & Pegawai', url: '/pegawai' }, { label: activeCategory.title }] : [{ label: 'Profil Hakim & Pegawai' }]}
            />

            <section className="container-page py-12 sm:py-16">
                <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <nav aria-label="Kategori pegawai" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
                        <Link href="/pegawai" className={chipClass(activeCategory === null)} aria-current={activeCategory === null ? 'page' : undefined}>
                            Semua
                        </Link>
                        {categories.map((category) => (
                            <Link key={category.id} href={category.url} className={chipClass(activeCategory?.id === category.id)} aria-current={activeCategory?.id === category.id ? 'page' : undefined}>
                                {category.title}
                                <span className="text-[11px] opacity-70">{category.count}</span>
                            </Link>
                        ))}
                    </nav>
                    <div className="w-full shrink-0 lg:w-80">
                        <Input
                            type="search"
                            value={term}
                            onChange={(event) => setTerm(event.target.value)}
                            placeholder="Cari nama atau jabatan…"
                            aria-label="Cari nama atau jabatan pegawai"
                            leading={<Search />}
                            trailing={
                                term ? (
                                    <button type="button" onClick={() => setTerm('')} aria-label="Hapus pencarian" className="flex text-subtle hover:text-fg">
                                        <X />
                                    </button>
                                ) : undefined
                            }
                        />
                    </div>
                </div>

                <p className="mb-4 text-[13px] text-muted" aria-live="polite">
                    Menampilkan <span className="font-semibold text-fg">{formatNumber(filtered.length)}</span> orang
                </p>

                {groups.length === 0 ? (
                    <div className="card">
                        <EmptyState icon={<Users />} title="Pegawai tidak ditemukan" description="Coba kata kunci atau kategori lain." />
                    </div>
                ) : (
                    <div className="flex flex-col gap-10">
                        {groups.map((group) => (
                            <section key={group.title} aria-label={group.title}>
                                {!activeCategory && <h2 className="mb-4 font-display text-lg font-semibold text-fg sm:text-xl">{group.title}</h2>}
                                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                                    {group.items.map((employee) => (
                                        <li key={employee.id}>
                                            <EmployeeCard employee={employee} />
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </div>
                )}
            </section>
        </SiteLayout>
    );
}
