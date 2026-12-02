import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Eye, EyeOff, Images, LockKeyhole, Newspaper, ShieldCheck, UserRound, UsersRound } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { FlashToaster } from '@/components/ui/flash-toaster';
import { Input } from '@/components/ui/input';
import type { SharedProps } from '@/types';

const FEATURES = [
    { icon: Newspaper, label: 'Berita & pengumuman' },
    { icon: UsersRound, label: 'Data pegawai' },
    { icon: Images, label: 'Galeri & video' },
];

export default function Login() {
    const { app } = usePage<SharedProps>().props;
    const [showPassword, setShowPassword] = useState(false);
    const form = useForm({ login: '', password: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(route('login.store'), { onFinish: () => form.reset('password') });
    };

    return (
        <div className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink text-white">
            <Head title="Masuk Panel Admin" />

            <img
                src="/assets/images/gedung-pn-gunung-sugih.jpg"
                alt=""
                className="absolute inset-0 -z-10 size-full object-cover object-[50%_35%]"
            />
            <div aria-hidden className="absolute inset-0 -z-10 bg-ink/60 lg:bg-gradient-to-r lg:from-ink/90 lg:via-ink/55 lg:to-ink/20" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-ink/85 to-transparent" />

            <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8 lg:pt-8">
                <Link href="/" className="flex min-w-0 items-center gap-3">
                    <img src={app.logoSmall} alt="" className="h-11 w-auto shrink-0 sm:h-12" />
                    <div className="min-w-0">
                        <p className="text-[9px] font-semibold tracking-[0.12em] text-gold uppercase sm:text-[11px] sm:tracking-[0.16em]">
                            {app.institution}
                        </p>
                        <p className="mt-0.5 font-display text-sm leading-tight font-semibold sm:text-base">{app.name}</p>
                    </div>
                </Link>

                <Link
                    href="/"
                    aria-label="Kembali ke website"
                    className="inline-flex size-10 shrink-0 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 text-[13px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto sm:px-4"
                >
                    <ArrowLeft className="size-4" />
                    <span className="hidden sm:inline">Kembali ke website</span>
                </Link>
            </header>

            <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_420px] lg:gap-16">
                <section className="hidden max-w-lg lg:block">
                    <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
                        <ShieldCheck className="size-3.5" /> Panel Admin
                    </span>
                    <h1 className="mt-5 font-display text-[44px] leading-[1.1] font-semibold tracking-tight">
                        Kelola informasi publik dengan rapi dan aman.
                    </h1>
                    <p className="mt-4 text-[15px] leading-relaxed text-white/75">
                        Berita, pengumuman, halaman layanan, data pegawai, galeri, dan video dikelola dari satu tempat dan langsung tampil di
                        website resmi.
                    </p>

                    <ul className="mt-8 grid grid-cols-3 gap-3">
                        {FEATURES.map(({ icon: Icon, label }) => (
                            <li key={label} className="rounded-xl border border-white/15 bg-white/5 p-3.5 backdrop-blur-sm">
                                <Icon className="size-5 text-gold" />
                                <p className="mt-2.5 text-xs leading-snug font-medium text-white/85">{label}</p>
                            </li>
                        ))}
                    </ul>
                </section>

                <div className="w-full max-w-[420px] justify-self-center lg:justify-self-end">
                    <div className="overflow-hidden rounded-2xl bg-surface text-fg shadow-lg shadow-black/25 ring-1 ring-black/5">
                        <div aria-hidden className="h-1 bg-gradient-to-r from-primary via-gold to-primary" />

                        <div className="p-6 sm:p-8">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                <LockKeyhole className="size-5" />
                            </div>
                            <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight sm:text-[26px]">Masuk ke Panel Admin</h2>
                            <p className="mt-1.5 text-sm text-muted">Gunakan email atau username akun admin yang aktif.</p>

                            <form onSubmit={submit} className="mt-7 flex flex-col gap-4" noValidate>
                                <Field label="Email atau username" error={form.errors.login} required>
                                    {(field) => (
                                        <Input
                                            {...field}
                                            name="login"
                                            autoComplete="username"
                                            autoFocus
                                            enterKeyHint="next"
                                            placeholder="nama@pn-gunungsugih.go.id"
                                            leading={<UserRound />}
                                            value={form.data.login}
                                            onChange={(event) => form.setData('login', event.target.value)}
                                        />
                                    )}
                                </Field>

                                <Field label="Password" error={form.errors.password} required>
                                    {(field) => (
                                        <div className="relative">
                                            <Input
                                                {...field}
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="current-password"
                                                enterKeyHint="go"
                                                placeholder="Masukkan password"
                                                leading={<LockKeyhole />}
                                                className="[&_input]:pr-11"
                                                value={form.data.password}
                                                onChange={(event) => form.setData('password', event.target.value)}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((value) => !value)}
                                                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                                className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:bg-surface-muted hover:text-fg"
                                            >
                                                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                            </button>
                                        </div>
                                    )}
                                </Field>

                                <Button type="submit" variant="primary" size="lg" loading={form.processing} className="mt-2 w-full">
                                    Masuk
                                </Button>
                            </form>

                            <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-surface-muted px-3.5 py-3 text-xs leading-relaxed text-muted">
                                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                                <p>Lupa password? Hubungi administrator TI pengadilan untuk mengatur ulang akun.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:pb-8">
                <p>
                    © {new Date().getFullYear()} {app.name}
                </p>
                <p>Akses terbatas untuk petugas yang berwenang.</p>
            </footer>

            <FlashToaster />
        </div>
    );
}
